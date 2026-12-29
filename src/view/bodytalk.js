/* How people feel, seen in how they stand (the owner, 28 Dec: "laughing, sulking and hugging, so you see a mood without
   reading it"). Nothing here is a number the player reads and nothing helps or hinders anybody: it is read from what is
   truly going on, what a talk is about, a poor or a high mood, a friend just home, and it goes no further than the picture.
     - toneOf: what sort of talk it is, by its topic: funny, sad, warm, cross, or none of these.
     - feel: a line comes up and the others take it as they would: they laugh once the joke is told, a grumpy one hardly;
       heads go down at bad news and a friend stood near puts a hand on a shoulder or holds them; arms go up in a quarrel.
     - greets, meet: somebody close to one just home goes over to them, and steps in for a hug.
     - feelStep: moods run their course; walking off, a blow or a bed ends one at once.
     - inside: the same among the party in a dungeon, by its own talk, in a lull and stood still.
   The pose is anim.felt (view/rig.js, over whatever they stand or sit doing; view/rigdata.js FELT_POSES). By chance and by
   what is said, never by a clock. View only: draws from Math.random, keeps nothing in the save. */
import { warmth, warmIn } from '../sim/fellows.js';
import { hasTrait } from '../sim/people.js';
import { isBrute } from './herolook.js';
const TONES = [
  ['funny', /^(now\.(burnt|prank|bet)|joke|word\.play|life\.(clumsy|trick)|three\.(tease|daft)|love\.tease|insult\.fond|game\.|riddle|nick\.name|friend\.odds|sleep\.snore|argue\.(won|daft)|lie\.told|singing\.bad|fight\.daft)/],
  ['sad', /^(guild\.(lost|raidlost|downed)|mood\.low|low\.mood|love\.old|life\.(lost|health)|lately\.(hurt|sulk)|now\.(hurt|bothhurt|scar)|kin\.none|kin\.miss|home\.miss|death\.|after\.shaky|hurt\.(now|other)|down\.now|fell\.after|shaken\.|scars|worry\.|people\.lost|odds\.sharp)/],
  ['warm', /^(guild\.(coback|won|raidwon|huntwon)|friend\.(kind|close|know|old)|lately\.(mended|compliment|friend)|now\.mended|life\.(sorry|old\.friend|good)|three\.(kind|help)|compliment|after\.(fight|thanks)|got\.up|saved\.one|say\.sorry|boss\.down|founders\.old|love\.sweet|odds\.thaw)/],
  ['cross', /^(three\.argue|life\.scold|argue\.|food\.argue|after\.blame|money\.lent|meets\.cold|met\.cold|callers\.cold|lately\.rival)/]];
export const toneOf = (topic, grave) => { const k = (TONES.find(([, r]) => r.test(topic || '')) || ['plain'])[0]; return grave && (k === 'funny' || k === 'cross') ? 'plain' : k; };
/* how long each lasts (s), how near its other one must be (tiles), whether it is done sat down too, and by one who has a
   weapon in hand (it stays there) */
export const FELT = {laugh: {t: [1.7, 3.1], sit: 1}, chuckle: {t: [1.1, 2], sit: 1, armed: 1}, nod: {t: [.9, 1.5], sit: 1, armed: 1}, shake: {t: [1, 1.7], sit: 1, armed: 1}, slump: {t: [4, 9], sit: 1, armed: 1},
  fold: {t: [6, 11]}, fling: {t: [1.1, 1.8], sit: 1}, pat: {t: [1.4, 2.2], near: 1.3}, hug: {t: [2.4, 3.8], near: .95}, spring: {t: [1.2, 2.2], armed: 1}};
export const HUG = {reach: 2.4, side: .59, sp: 1.15, max: 3, home: 150, close: .6, far: 16};      /* reach: how near two must be for one to step in; side: where they stop, either side of the middle; home: game seconds a homecoming is news */
const rnd = ([a, b]) => a + Math.random()*(b - a), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), walks = w => !!(w.path && w.path.length);
const armed = w => !!(w.carryDraw || w.gear && w.gear.weapon && !w.armsOff) && !/^(talk|sip|eat|toast|warm|hold)/.test(w.anim.work || '');      /* (one who talks with their hands has slung it already) */
/* whether w can be seen to feel anything now: up, still, and with nothing in hand that would stop for it */
const free = w => !!w && !!w.anim && !w.animal && !walks(w) && !w.leave && !w.glide && !w.lying && !w.downed && !w.upstairs && !w.dead && !(w.anim.atk > 0) && (w.seated || !w.anim.work || /^(look|talk|sip|eat|toast|warm|hold|leanon)$/.test(w.anim.work));
/* the pose put on, after wait seconds; false if they cannot: sat with no way of doing it sat, or their hands full */
export function put(w, k, wait = 0){ const F = FELT[k]; if (!F || !free(w)) return false; if (k === 'laugh' && armed(w)) return put(w, 'chuckle', wait);
  if (w.seated ? !F.sit : armed(w) && !F.armed) return false; w.feltN = {k: w.seated ? k + 'sit' : k, t: rnd(F.t), in: wait}; return true; }
const temper = (g, w) => { const h = g && g.heroes && g.heroes[w.name]; return h ? {sour: hasTrait(h, 'grumpy') ? .3 : hasTrait(h, 'cheerful') ? 1.4 : 1, mood: h.mood || 0} : {sour: 1, mood: 0}; };
const close = (g, a, b) => a.name && b.name && g && g.heroes && g.heroes[a.name] && g.heroes[b.name] ? warmth(g, a.name, b.name) : 0;
/* a line said by w, heard by others; last: the one the talk ends on (a joke's point) */
export function feel(tone, w, others, last, g){
  const T = temper(g, w), k = Math.random();
  if (tone === 'funny'){ if (last || k < .22) for (const o of others) if (Math.random() < .82*temper(g, o).sour) put(o, Math.random() < .7 ? 'laugh' : 'chuckle', .4 + Math.random()*.7); else if (last && Math.random() < .5) put(o, 'shake', .5); if (last && k < .45*T.sour) put(w, 'chuckle', 1 + Math.random()*.6); return; }
  if (tone === 'sad'){ if (k < .55) put(w, 'slump'); const o = others[0]; if (!o) return; if (last && comfort(w, o, g, .4)) return; if (Math.random() < .35) put(o, Math.random() < .6 ? 'nod' : 'slump', .8); return; }
  if (tone === 'warm'){ const o = others[0]; if (last && o && comfort(o, w, g, .22)) return; for (const q of others) if (Math.random() < .4) put(q, 'nod', .5 + Math.random()*.6); return; }
  if (tone === 'cross'){ if (k < .5) put(w, 'fling'); for (const o of others) if (Math.random() < .55){ const sulk = Math.random() < .55; if (put(o, sulk ? 'fold' : 'shake', .3 + Math.random()*.6) && sulk) o.feltN.from = w; } return; }
  if (k < .1) put(w, 'fling', .3); for (const o of others) if (Math.random() < .3) put(o, Math.random() < .84 ? 'nod' : 'shake', .6 + Math.random()*.8); }
/* b holds a, or lays a hand on their shoulder: only somebody they are close to is held */
function comfort(a, b, g, p){ if (!free(a) || !free(b) || a.seated || b.seated) return false; const c = close(g, a, b), d = far(a, b);
  if (c >= HUG.close && Math.random() < p && stepIn(b, a, g)) return true; return d < FELT.pat.near && c > -.1 && Math.random() < .6 && touch(b, a, 'pat'); }
function touch(b, a, k){ if (!put(b, k, .2)) return false; b.feltN.q = a; return true; }
const toward = (w, q) => { if (!w.seated) w.facing = (q.x - w.x - (q.y - w.y)) > 0 ? 1 : -1; };
/* one steps in to hold the other: both stand, the ground between them clear, and they stop side to side on the screen so
   each is seen. They walk the step like any other (their feet go by the ground they cover) */
function stepIn(b, a){ const d = far(a, b); if (d > HUG.reach || d < .05 || armed(a) || armed(b) || a.hugN || b.hugN) return false;
  const s = b.x - b.y > a.x - a.y ? 1 : -1; b.hugN = {q: a, s, t: 0}; a.hugN = {q: b, s: -s, t: 0, still: true}; return true; }
/* a broad berserker takes more room to put one's arms round */
const big = w => w.cls === 'berserker' && isBrute(w.name) ? .12 : 0;
/* a step of dt for everyone of ws; open(x, y): whether that ground can be stood on */
export function feelStep(ws, dt, open){
  for (const w of ws){ if (!w.anim || w.animal) continue; const H = w.hugN;
    if (H){ const q = H.q; if ((H.t += dt) > HUG.max || !q.hugN || q.hugN.q !== w || !free(w) || !free(q)){ w.hugN = null; if (q.hugN && q.hugN.q === w) q.hugN = null; }
      else { toward(w, q); const S = HUG.side + big(w) + big(q), tx = q.x + H.s*S, ty = q.y - H.s*S, dx = tx - w.x, dy = ty - w.y, m = Math.hypot(dx, dy), st = HUG.sp*dt;
        if (!H.still && m > .06){ const nx = m <= st ? tx : w.x + dx/m*st, ny = m <= st ? ty : w.y + dy/m*st; if (open && !open(nx, ny)){ w.hugN = q.hugN = null; if (far(w, q) < FELT.pat.near) touch(w, q, 'pat'); } else { w.x = nx; w.y = ny; } }
        else if (!H.still){ w.hugN = q.hugN = null; if (put(w, 'hug') && put(q, 'hug', .15)){ w.feltN.t = q.feltN.t = rnd(FELT.hug.t); w.feltN.q = q; q.feltN.q = w; } } } }
    const N = w.feltN; if (!N){ if (w.anim.felt) w.anim.felt = null; continue; }
    if (!free(w) || !!w.seated !== /sit$/.test(N.k)){ w.feltN = null; w.anim.felt = null; continue; } if (N.q) toward(w, N.q); else if (N.from){ toward(w, N.from); w.facing = -w.facing; }      /* (a sulker turns their back on whoever it was) */
    if (N.in > 0){ N.in -= dt; continue; } if ((N.t -= dt) <= 0){ w.feltN = null; w.anim.felt = null; } else w.anim.felt = N.k; } }
/* the bubbles of each talk going on (view/chatter.js), each taken once, as it comes up */
export function heed(B, live, fit, g){ for (const L of live) for (const b of B) if (b.c === L.c && b.t >= 0 && !b.felt){ b.felt = true; const w = fit(b.id); if (w) feel(L.tone, w, L.ids.filter(i => i !== b.id).map(fit).filter(Boolean), !B.some(q => q.c === L.c && q.t < 0), g); } }
/* who goes over to q, just home (backAt): the nearest who is close to them and may leave what they are at, or null; and the
   two met: held, or a hand on the shoulder, or a nod */
export const greets = (q, ws, g, may) => { if ((g.clock || 0) - q.backAt > HUG.home) return null; let best = null, bd = HUG.far;
  for (const w of ws) if (w !== q && w.name && !(w.backAt != null && (g.clock || 0) - w.backAt < HUG.home) && far(q, w) < bd && close(g, w, q) >= HUG.close && (!may || may(w))){ best = w; bd = far(q, w); } return best; };
export function meet(w, q, g){ if (!free(w) || !free(q) || w.seated || q.seated || far(w, q) > HUG.reach) return false; toward(w, q); toward(q, w);
  return stepIn(w, q) || (far(w, q) < FELT.pat.near ? touch(w, q, 'pat') : put(w, 'nod')); }
/* on their own (view/chatter.js alone): what a mood does to somebody with nothing on their mind but that; or null */
export const LOW = -.35, HIGH = .5;
export const moodOf = (w, g) => { const h = w.name && g && g.heroes && g.heroes[w.name]; return h ? h.mood || 0 : w.mood || 0; };
export const lonely = m => m < LOW && Math.random() < .6 ? Math.random() < .5 ? 'fold' : 'slump' : m > HIGH && Math.random() < .3 ? 'spring' : null;
/* the party inside a dungeon: {id: {work, till}} by the line being said. Only who stands still in a lull is drawn so */
const IN = new WeakMap();
export function inside(run, e, at){ const C = run.talk && run.talk.cur; if (run.home || run.inFight || run.scene || run.raid || e.downed || !e.alive || e.asleep || e.sleep) return null;
  let M = IN.get(run); if (!M) IN.set(run, M = {cur: null, i: -1, by: new Map()}); if (C && (C !== M.cur || C.i !== M.i)){ M.cur = C; M.i = C.i; hears(run, C, M); }
  const P = M.by.get(e.id); if (!P || run.t < P.from || run.t >= P.till || at && !/sit$|^(warm|look|talk|sip|eat|hold|cheer)$/.test(at)) return null; const s = /sit$/.test(at || ''); return s && !FELT[P.work].sit ? null : s ? {work: P.work + 'sit', face: 0} : P; }
function hears(run, C, M){ const ln = C.lines && C.lines[C.i], w = ln && ln.h; if (!w) return; const tone = toneOf(String(C.id || '').replace(/^(deep|h):/, ''), C.mood === 'tense' || C.pri > 0), last = C.i >= C.lines.length - 1, by = new Set(C.lines.map(l => l.h)), set = (h, k, wait) => { const F = FELT[k]; M.by.set(h.id, {work: k, from: run.t + wait, till: run.t + wait + rnd(F.t), face: h === w ? 0 : (k === 'fold' ? -1 : 1)*Math.sign(w.x - h.x - (w.y - h.y)) || 0}); };
  for (const o of run.heroes){ if (o === w || o.downed || !o.alive || far(o, w) > 5) continue; const s = hasTrait(o, 'grumpy') ? .3 : 1, near = far(o, w) < FELT.pat.near, r = Math.random();
    if (tone === 'funny'){ if ((last || r < .2) && Math.random() < (by.has(o) ? .85 : .5)*s) set(o, Math.random() < .6 ? 'laugh' : 'chuckle', .5 + Math.random()*.6); }
    else if ((tone === 'sad' || tone === 'warm') && last && near && by.has(o) && warmIn(run, o, w) > -.1 && r < .6) set(o, 'pat', .3);
    else if (tone === 'cross'){ if (by.has(o) && r < .5) set(o, r < .28 ? 'fold' : 'shake', .4); } else if (by.has(o) && r < .4) set(o, 'nod', .6 + Math.random()*.7); }
  if (tone === 'sad' && Math.random() < .5) set(w, 'slump', 0); else if (tone === 'cross' && Math.random() < .5) set(w, 'fling', 0); else if (tone === 'funny' && last && Math.random() < .35) set(w, 'chuckle', 1.1); }
