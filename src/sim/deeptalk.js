/* Friends talking inside a dungeon (24 Dec, the owner: "yes please do, variety is king and it should be naturally sounding
   like friends actually speak"). A library of conversations (sim/talklines/deep1.js to deep12.js) in the hall library's form
   (sim/lifefacts.js parseTalk), picked by what is true of the contract as they open their mouths. A topic comes up only
   while every one of its conditions holds:
     a moment    a word of momentsOf: fought, loot, rest, supper, morning, boss, near, down...; one with 'plain' may be said
                 while a friend is down or a master's door stands before them, and nothing else is
     f.<family>  the weather and how it goes by sim/talk.js runMood (f.flood, f.lowsupply); p.<kind> the kind of place
                 (p.mine, p.crypt|barrow: any of them)
     two people  own, friend, close, odds, strangers, samecls, samehome; three (A: B: C:), four, five, six (to F:); solo (nobody
                 answers); ally (b is of the guild that went in beside the Company)
     one of them a.hurt, b.kin, a.t.lazy, b.v.dry, a.c.mage, b.n.Wren
     did.<topic> these two have talked of it already in this contract, a while ago: how a joke comes back
   '!' says not. {a.food} a person's own (factsOf: the same as they say in the hall), {b.name}, {fallen}, {hurt}, {place}.
   Talk only: reads the run, draws from its own talk stream (run.br), and remembers in run.talk, which is never saved; a
   conversation heard is not heard again for a long while by the list the game already keeps (run.heard). To add lines:
   another file in FILES; something new to speak about: a word in momentsOf */
import d1 from './talklines/deep1.js'; import d2 from './talklines/deep2.js'; import d3 from './talklines/deep3.js'; import d4 from './talklines/deep4.js';
import d5 from './talklines/deep5.js'; import d6 from './talklines/deep6.js'; import d7 from './talklines/deep7.js'; import d8 from './talklines/deep8.js'; import d9 from './talklines/deep9.js'; import d10 from './talklines/deep10.js'; import d11 from './talklines/deep11.js'; import d12 from './talklines/deep12.js';
import { factsOf, parseTalk, first, CRITTER } from './lifefacts.js'; import { FOUNDER_PART } from './classes.js'; import { voiceFor, saidLately } from './voices.js'; import { traitsOf } from './people.js'; import { fits } from './wordfit.js'; import { los } from './path.js'; import { pickJoke, inOn, isOurs } from './jokes.js'; import { realmHour } from './dungeoncamp.js'; import { SETTINGS, isOpenAir } from './settings.js';
const FILES = [d1, d2, d3, d4, d5, d6, d7, d8, d9, d10, d11, d12];
/* max: a bubble's length; back: seconds before a joke may come back; near: a foe in sight this close hushes them; chance: how
   often a lull is one of these (joined: while somebody new has their own first weeks to talk about); w: how much sooner a
   topic comes up that is about this very moment, this place, or a joke of theirs, or plain talk with no joke in it */
export const DEEP = {max: 84, back: 150, near: 7.5, chance: .7, joined: .35, crowd: .14, ally: .25, beside: 6, tries: 12, lately: 3, w: {camp: 40, now: 6, place: 1.6, back: 5, mine: 1.7, plain: 2.5}};
let LIB = null;
export function library(){ return LIB || (LIB = parseTalk(FILES)); }
export const deepCounts = () => { const L = library(); return {topics: L.length, conversations: L.reduce((n, T) => n + T.lines.length, 0)}; };

/* ---------------------------------------------------------------- what is true now */
/* the moments, each a word a topic may wait on. Those that call for a word about them at once are in NOW */
export const NOW = new Set('fought loot found gold cache trapped spotted rose bossdead kills floor saved rest supper morning puzzle boss near lowpots nopots dark hungry down fell shaken hurtnow stew meal'.split(' '));
export const WORDS = new Set([...NOW, ...'any plain solo alone two few many early long late deep first allies guest night day grand under three four five six ally'.split(' ')]);
const FAM = /^f\.(rain|storm|snow|fog|mist|night|ash|frost|flood|drip|draft|crypt|sewer|frostvault|forge|ruin|wreck|fey|mine|depths|hardfight|fallen|wounded|lowsupply|victory|bossdoor|rival|puzzle|elite|named)$/;
export const hushed = run => (run.foes || []).some(f => f.alive && f.team !== 0 && !f.dormant && run.heroes.some(h => h.alive && !h.downed && Math.hypot(h.x - f.x, h.y - f.y) < DEEP.near && los(run.d, h.x, h.y, f.x, f.y)));
/* the kind of place: its setting, or for the older sites (all of the crypt's setting) what the site itself is */
export const placeOf = run => { const w = run.where || {}; return w.rift ? 'rift' : w.set && w.set !== 'crypt' ? w.set : w.kind || 'crypt'; };
export const PLACES = 'crypt abbey barrow dig vault gate tower cave den rift'.split(' ').concat(Object.keys(SETTINGS));
export function momentsOf(run, st, fams, down){ const M = new Set(['any', 'plain']), on = (k, v) => { if (v) M.add(k); }, bb = (k, s) => (run.bb || []).some(f => f.k === k && run.t - f.t < s), tag = k => (run.ctx || []).some(c => c.tag === k && c.until > run.t), S = run.supplies || {}, N = run.busy, night = N && N.kind === 'night';
  on('fought', tag('afterfight') || tag('hurt')); on('loot', tag('loot') || tag('equip')); on('found', bb('great_loot', 60) || bb('power_find', 60) || bb('set_find', 60)); on('gold', bb('gold', 40)); on('cache', bb('cache', 40)); on('trapped', bb('trap_hit', 40)); on('spotted', bb('trap_spotted', 30)); on('rose', bb('rise', 40)); on('bossdead', bb('boss_down', 90)); on('kills', bb('kills', 40)); on('floor', bb('new_floor', 35)); on('saved', bb('rescue', 60));
  on('rest', N && N.kind === 'camp'); on('supper', night && N.phase === 'pitch'); on('morning', night && N.phase === 'strike');  on('puzzle', N && N.kind === 'puzzle'); on('boss', fams.bossdoor); on('near', !night && hushed(run));
  on('nopots', !run.scene && S.pot_hp === 0); on('lowpots', !run.scene && S.pot_hp > 0 && S.pot_hp <= 2); on('dark', !run.scene && S.torch === 0); on('hungry', night && N.lit ? !!N.hungry : !run.scene && S.bread === 0); on('meal', night && N.phase === 'pitch' && N.lit && !N.hungry); on('stew', M.has('meal') && N.style === 'wild'); on('under', !isOpenAir(run.where) && !/^(tower|gate|canopy)$/.test(placeOf(run))); on('down', isDown(run)); on('fell', !M.has('down') && !!fams.fallen); on('shaken', st.some(h => h.shaken)); on('hurtnow', st.some(h => h.hp < h.maxHp*.45));
  on('alone', st.length === 1); on('two', st.length === 2); on('few', st.length <= 3); on('many', st.length >= 5); on('early', run.t < 240 && !run.floorIdx); on('first', !run.floorIdx); on('long', run.t > 900); on('late', run.t > 2400 || run.nights && run.nights.n > 0); on('deep', run.floorIdx >= 2); on('grand', !!run.grand); on('allies', run.heroes.some(h => h.ally != null && !h.downed) || !!(run.meet && run.meet.joined && !run.meet.done)); on('guest', !!(run.qnpc && run.qnpc.alive !== false && run.qnpc.st !== 'caged'));
  const hr = realmHour(run); on('night', hr != null && (hr >= 21 || hr < 5)); on('day', hr != null && hr >= 7 && hr < 18); return M; }
const bondOf = (run, a, b) => (run.bonds || {})[[a.name, b.name].sort().join('|')] || 0, lead = h => !!FOUNDER_PART[h.name];
const VOICES = {three: 'c', four: 'd', five: 'e', six: 'f'}, MORE = ['c', 'd', 'e', 'f'];
const PAIR = {own: X => ![X.a, X.b, ...MORE.map(k => X[k])].some(h => h && lead(h)), friend: X => bondOf(X.run, X.a, X.b) >= .25, close: X => bondOf(X.run, X.a, X.b) >= .6, odds: X => bondOf(X.run, X.a, X.b) <= -.25, samecls: X => X.a.cls === X.b.cls, samehome: X => !!X.F.a.home && X.F.a.home === X.F.b.home,
  strangers: X => Math.abs(bondOf(X.run, X.a, X.b)) < .1 && !(lead(X.a) && lead(X.b)) && /^(welcome|settling)$/.test((lead(X.a) ? X.b : X.a).join || '')};
const ONE = {home: (h, F) => !!F.home, kin: (h, F) => !!F.kin, sister: (h, F) => F.kin === 'sister', brother: (h, F) => F.kin === 'brother', sweet: (h, F) => !!F.sweetn, single: (h, F) => !F.sweetn, old: (h, F) => F.old || h.name === 'Odrin', young: (h, F) => F.young, pet: (h, F) => !!F.pet, critter: (h, F) => CRITTER.has(F.fear), founder: h => lead(h), new: h => /^(welcome|settling)$/.test(h.join || ''),
  hurt: h => h.hp < h.maxHp*.45, whole: h => h.hp > h.maxHp*.85, shaken: h => !!h.shaken, low: h => (h.mood || 0) < -.3, high: h => (h.mood || 0) > .4, scar: h => (h.scars || []).length > 0, fell: (h, F, X) => (X.run.bb || []).some(f => f.k === 'ally_down' && f.who === h.id && X.run.t - f.t < 240)};
const VALUED = {t: (h, F, v) => traitsOf(h).includes(v), v: (h, F, v) => voiceFor(h) === v, c: (h, F, v) => h.cls === v, n: (h, F, v) => h.name === v};
/* a condition as a test of the moment X, or null when nobody knows the word (the check reads this) */
const TESTS = new Map();
export function condition(tok){ let T = TESTS.get(tok); if (T !== undefined) return T; const not = tok[0] === '!', k = not ? tok.slice(1) : tok; let m; T = null;
  if (WORDS.has(k)) T = X => VOICES[k] ? !!X[VOICES[k]] : k === 'ally' ? !!X.b && !isOurs(X.b) : k === 'solo' ? !X.b : X.M.has(k); else if (PAIR[k]) T = X => !!X.b && PAIR[k](X); else if ((m = /^p\.([\w|]+)$/.exec(k)) && m[1].split('|').every(q => PLACES.includes(q))){ const L = m[1].split('|'); T = X => L.includes(placeOf(X.run)); } else if (FAM.test(k)) T = X => !!X.fams[k.slice(2)];
  else if ((m = /^did\.([\w.]+)$/.exec(k))) T = X => !!X.b && didTalk(X, m[1]);
  else if ((m = /^([a-f])\.fear:(\w+)$/.exec(k))) T = X => !!X[m[1]] && (X.F[m[1]].fear || '').endsWith(m[2]);
  else if ((m = /^([a-f])\.([tvcn])\.(\w+)$/.exec(k))) T = X => !!X[m[1]] && VALUED[m[2]](X[m[1]], X.F[m[1]], m[3]);
  else if ((m = /^([a-f])\.(\w+)$/.exec(k)) && ONE[m[2]]) T = X => !!X[m[1]] && !!ONE[m[2]](X[m[1]], X.F[m[1]], X);
  if (T && not){ const Y = T; T = X => !Y(X); } TESTS.set(tok, T); return T; }
const GUILD = '«G»', SLOTS = new Set(['fallen', 'hurt', 'place', 'owner']);
export const slotKnown = k => { const m = /^([a-f])\.(\w+)$/.exec(k); return m ? m[2] === 'name' || m[2] === 'guild' || m[2] in factsOf({name: 'Someone', cls: 'knight'}) : SLOTS.has(k); };

/* ---------------------------------------------------------------- one of them, said by these people */
const memOf = run => run.talk.deep || (run.talk.deep = {of: new Map(), lately: []}), pairKey = (a, b) => [a.name, b.name].sort().join('|');
function didTalk(X, id){ const t = memOf(X.run).of.get(id + '|' + pairKey(X.a, X.b)); return t != null && X.run.t - t > DEEP.back; }
/* a founder's family is told elsewhere; a brother or a sister only for one who has them; nobody speaks of themself by name */
const KIN_WORD = /\b[Mm]y (?:old |big |little )?(mother|father|gran|sister|brother|uncle|aunt|cousin|mum|dad)\b/g, esc = s => s.replace(/[^\w ]/g, '\\$&');
function mouthOk(h, F, t){ for (const m of t.matchAll(KIN_WORD)){ if (lead(h) && !(h.name === 'Brynja' && m[1] === 'gran')) return false; if ((m[1] === 'sister' || m[1] === 'brother') && F.kin !== m[1]) return false; }
  return !new RegExp('\\b' + esc(first(h.name)) + '\\b').test(t) && fits(t, h); }
function fill(t, X){ let miss = X.slots.fallen && t.includes('{fallen}') && [X.a, X.b, ...MORE.map(k => X[k])].some(h => h && h.name === X.slots.fallen); const out = t.replace(/\{([\w.]+)\}/g, (_, k) => { const m = /^([a-f])\.(\w+)$/.exec(k), h = m && X[m[1]], v = m ? h && (m[2] === 'name' ? first(h.name) : m[2] === 'guild' ? h.guild || GUILD : X.F[m[1]][m[2]]) : k === 'place' ? X.slots[k] : X.slots[k] && first(X.slots[k]); if (!v){ miss = true; return ''; } return v; });
  return miss ? null : out.replace(/(^['"]?|[.!?] ['"]?)([a-z])/g, (_, a, b) => a + b.toUpperCase()); }
/* small talk begun in a quiet moment stops there when a friend goes down or a foe comes in sight, line by line */
const isDown = run => run.heroes.some(h => h.downed && h.alive && !h.dead);
export const deepHolds = (run, cur) => cur.topic !== 'deep' || cur.plain || !isDown(run) && (run.busy && run.busy.kind === 'night' || !hushed(run));
/* a conversation as these people would say it, or null when they would not */
function sayAs(run, l, Y, room){ const lines = l.turns.map(([q, t]) => ({h: Y[q], text: /^\.+$/.test(t) ? '...' : fill(t, Y)})), secs = lines.reduce((s, x) => s + (x.text ? Math.max(2.2, 1.6 + x.text.length*.055) + .3 : 0), 0);
  return (!room || secs <= room) && lines.every(x => x.h && x.text && x.text.length <= DEEP.max && mouthOk(x.h, factsOf(x.h), x.text) && !saidLately(run.vmem || {said: []}, x.text)) ? lines : null; }
/* one of the jokes they carry from dungeon to dungeon (sim/jokes.js says which, and who is in on it) */
function jokeTalk(run, B, st, M, mood, room){ const P = pickJoke(run, B, st, !M.has('fought') && !M.has('kills') && !M.has('early')); if (!P) return null; const [T, w, a, b, o] = P;
  const more = B.shuffle(inOn(P, st)), Y = Object.assign({run, M, fams: mood.fams, slots: Object.assign({}, mood.slots, {owner: o}), a, b, c: null, F: {a: factsOf(a), b: factsOf(b), c: null}}); MORE.forEach((k, i) => { if (more[i]){ Y[k] = more[i]; Y.F[k] = factsOf(more[i]); } });
  /* everybody in on it may join in: the ones with more voices come up as often as all the others together */
  let ok = B.shuffle(T.lines.filter(l => l.cond[0] === w && l.n <= 2 + more.length && !run.heard.has('joke:' + l.id) && l.cond.slice(1).every(k => condition(k)(Y)))); const crowd = ok.filter(l => l.n > 2); if (crowd.length && B() < .5) ok = [...crowd, ...ok];
  for (const l of ok){ const lines = sayAs(run, l, Y, room); if (lines) return {id: 'joke:' + l.id, pri: 0, topic: 'deep', plain: false, mood: null, lines, joke: P}; } return null; }
/* how many speak in a topic */
const voices = T => T.voices || (T.voices = T.cond.includes('solo') ? 1 : T.cond.includes('six') ? 6 : T.cond.includes('five') ? 5 : T.cond.includes('four') ? 4 : T.cond.includes('three') ? 3 : 2);
/* st: the Company's own who are up and awake; mood: sim/talk.js runMood; o: {down, room: seconds there are for it, beside: those of the parties beside them, up and near: another guild's, or a squad of ours} -> a
   conversation in sim/talk.js chooseTalk's form, or null */
export function deepTalk(run, B, st, mood, o){ o = o || {}; if (!st.length || run.raid || run.scene) return null;
  const M = momentsOf(run, st, mood.fams, !!o.down), grave = M.has('down') || M.has('boss') || M.has('near'), mem = memOf(run), who = B.shuffle(st.slice()), F = h => h ? factsOf(h) : null, said = run.talk.said || {};
  if (!grave && !M.has('fell') && st.length > 1){ const j = jokeTalk(run, B, st.concat((o.beside || []).filter(isOurs)), M, mood, o.room); if (j) return j; }
  /* whoever has said least comes first now and then, so everyone gets a turn */
  if (who.length > 2 && B() < .5) who.sort((p, q) => (said[p.name] || 0) - (said[q.name] || 0));
  /* now and then four to six at once, and with the guild that went in beside them; else a pair, or three */
  const casts = [], ally = o.beside && o.beside.length && B() < DEEP.ally ? B.pick(o.beside) : null;
  if (ally) casts.push(who.length > 1 && B() < .25 ? [who[0], ally, who[1]] : [who[0], ally]);
  if (who.length >= 4 && B() < DEEP.crowd) casts.push(who.slice(0, B.int(4, Math.min(6, who.length))));
  if (who.length < 2 || B() < .12) casts.push([who[0]]); if (who.length >= 3 && B() < .22) casts.push([who[0], who[1], who[2]]); if (who.length >= 2) casts.push([who[0], who[1]]); if (who.length >= 3) casts.push([who[2], who[1]], [who[0], who[2]]);
  for (const cast of casts){ const [a, b, c] = cast, n = cast.length, more = {}, mf = {}; MORE.forEach((k, i) => { more[k] = cast[i + 2] || null; mf[k] = F(more[k]); });
    const base = Object.assign({run, M, fams: mood.fams, slots: mood.slots}, more), X = Object.assign({}, base, {a, b, F: Object.assign({a: F(a), b: F(b)}, mf)}), Z = b && Object.assign({}, base, {a: b, b: a, F: Object.assign({a: X.F.b, b: X.F.a}, mf)}), ways = b ? !isOurs(b) ? [X] : B() < .5 ? [X, Z] : [Z, X] : [X];
    const live = []; let sum = 0;
    for (const T of library()){ if (voices(T) !== n || (!!b && !isOurs(b)) !== T.cond.includes('ally') || grave && !T.cond.includes('plain') || mem.lately.includes(T.id)) continue;
      const Y = ways.find(w => T.cond.every(k => condition(k)(w))); if (!Y) continue; const back = b && mem.of.has(T.id + '|' + pairKey(a, b)); if (back && !didTalk(Y, T.id)) continue;
      const W = DEEP.w, w = back ? (T.lines.some(l => l.cond.some(k => k.startsWith('did.'))) ? W.back : .4) : T.cond.some(k => /^(supper|meal|stew|morning)$/.test(k)) ? W.camp : T.cond.some(k => NOW.has(k)) ? W.now : T.cond.some(k => /^[fp]\./.test(k)) ? W.place : T.cond.some(k => /^[a-f]\.[tvcn]\./.test(k)) ? W.mine : T.id.startsWith('plain.') ? W.plain : 1; live.push([T, Y, w, back]); sum += w; }
    for (let i = 0; i < DEEP.tries && live.length; i++){ let r = B()*sum, j = 0; for (; j < live.length - 1; j++){ r -= live[j][2]; if (r <= 0) break; } const [T, Y, w, back] = live[j];
      const ok = T.lines.filter(l => !run.heard.has('deep:' + l.id) && l.cond.some(k => k.startsWith('did.')) === !!back && l.cond.every(k => condition(k)(Y)));
      if (ok.length){ const l = ok[B.int(0, ok.length - 1)], lines = sayAs(run, l, Y, o.room);
        if (lines){
          if (b) mem.of.set(T.id + '|' + pairKey(a, b), run.t); mem.lately.unshift(T.id); mem.lately.length = Math.min(mem.lately.length, DEEP.lately);
          return {id: 'deep:' + l.id, pri: grave ? 1 : 0, topic: 'deep', plain: T.cond.includes('plain'), mood: grave || M.has('fell') ? 'tense' : null, lines}; } }
      sum -= w; live.splice(j, 1); } }
  return null; }
