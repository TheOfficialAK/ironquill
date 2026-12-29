/* The Company comes to a quiet moment on the road (after 460; the user, 28 Dec: "people walk from left to right to start
   the event, always the same movements in a different skin"). Where somebody is met, they bring the beginning with them
   (view/roadmeet.js); at a shrine, in a fog, by a ford there is nobody else, and the whole file only walked up to the spot
   and stood. Here they come to it in ways of their own, from the very places the road has them in when it begins. The
   scene goes on underneath as it was settled (view/entrance.js lays this over its first walk), so its words, its time and
   its end are untouched. View only; nothing is saved.
     hush      they stop short, and for a breath nobody stirs at all; then on, one after another
     close     in close together, stopping to listen, each turned another way
     halt      sat down for a moment first, and somebody looks up
     file      one behind another along the edge of the road, minding their feet
     ahead     one has gone on and found it, and waves the rest up
     straggler one has dropped behind with a boot, and runs to catch them up
     aside     one is off in the grass and sees it from there
     passed    they are by it already when one of them turns round */
import { hashSeed } from '../sim/rng.js';
import { groundOf, finish, layOver } from './entrance.js';
import { standBack, countryOf } from './standclear.js';

export const QUIET = {breath: 1.7, paces: [1.6, 1.8, 2, 2.2], near: 4, talk: .7};      // breath: the least they stand still for in a hush (s); paces: how they walk, quicker when the ground is short of time (cells a second; the road's own is 1.5); near: how far off the file may be and still be who begins it; talk: how often somebody says a word on the way in
export const QUIET_WAYS = {
  shrine: ['passed', 'hush', 'ahead', 'straggler'], defiled: ['hush', 'ahead', 'passed'], waystone: ['passed', 'hush', 'aside', 'ahead'], battlefield: ['hush', 'aside', 'straggler', 'passed'], chapel: ['aside', 'halt', 'passed', 'ahead'], hanged: ['hush', 'close', 'file'],
  wisps: ['hush', 'close', 'file', 'aside'], fog: ['close', 'hush', 'file'], shadow: ['hush', 'close', 'halt'], frost: ['close', 'straggler', 'halt', 'hush'], ashsquall: ['close', 'hush', 'straggler'],
  rockfall: ['file', 'halt', 'straggler'], pass: ['file', 'halt', 'ahead', 'straggler'], ford: ['ahead', 'file', 'halt', 'straggler'], bridge: ['ahead', 'file', 'halt', 'straggler'], newbridge: ['ahead', 'file', 'straggler'], ferryman: ['halt', 'file', 'straggler', 'ahead'], herbs: ['aside', 'passed', 'straggler', 'halt'], again: ['straggler', 'ahead', 'halt'],
  'arc:main3': ['hush', 'halt', 'close'], 'arc:c_pyre': ['halt', 'aside', 'hush'], 'arc:s_veil': ['file', 'straggler', 'halt'], 'arc:cult_preacher': ['passed', 'hush', 'ahead']};
const LAST = {any: ''}, CHOSEN = new WeakMap(), SIGHT = /^(cross|f_altar|gallows|boulder|depthpost|bridgestub|ferrybell)$/;
const STILL = new Set(['hanged', 'shadow', 'arc:main3']);      // (no place for a joke: nobody says a word)
const REST = ['sipsit', 'stretch', 'sit', 'mend', 'look', 'wipe'];

/* the scene played ahead to the end of its walk, as the road is laid (never in a frame that is walked) */
export function quietGround(e, o){ if (!QUIET_WAYS[e.id]) return null; let Y = null; try { Y = groundOf(o, true); } catch (err){ Y = null; }
  if (Y){ const G = [], a = Math.min(...Y.x0.map(p => p[0])); for (let x = a; x < Y.C[0] + 5; x++) for (let y = -5; y <= 5; y++) if (Math.abs(y) < 3 || x > Y.C[0] - 9) G.push([x, Y.C[1] + y]); standBack(o.area ? Object.getPrototypeOf(o.area) : Y.d, G, countryOf(o.land || {})); }      // (no tall tree over anybody on the way in)
  return Y; }
/* the way it begins this time: never the last this kind had, nor the last any had, while there is another */
export function quietOrder(e, seed){ const L = QUIET_WAYS[e.id] || [], at = CHOSEN.get(e); if (at) return [at]; const h = hashSeed('quiet', seed || 0, e.id) % (L.length || 1), S = k => (LAST[e.id] === k ? 2 : 0) + (LAST.any === k ? 1 : 0); return L.map((_, i) => L[(i + h) % L.length]).sort((a, b) => S(a) - S(b)); }
/* begun: from where the men of the file are now, everyone's way to the spot; says which way it is, or null */
export function quietBegin(e, sr, Y, men, road){ if (!Y || sr.tick > 0) return null; const now = sr.heroes.map((h, i) => { const m = men.find(z => z.name === h.name); return m && Math.hypot(m.x - h.x, m.y - h.y) < QUIET.near ? [m.x, m.y] : [Y.x0[i][0], Y.x0[i][1]]; });
  for (const kind of quietOrder(e, sr.seed)) for (const v of QUIET.paces) for (const side of [1, -1]){ Y.took.length = 0; const P = way(Object.assign({}, Y, {x0: now, v, whole: true}), kind, side, road, e.id); if (!P) continue; if (!CHOSEN.has(e)){ CHOSEN.set(e, kind); LAST[e.id] = kind; LAST.any = kind; } layOver(sr, e.scene.o, P); return kind; }
  return null; }

export function way(Y, kind, s0, road, id){ const {d, sp, end, H, N, C, x0, free, h01} = Y, W = {}, side = (h01(1) < .5 ? -1 : 1)*s0; if (N < 2 && kind !== 'hush' && kind !== 'halt') return null;
  const L = H.map((h, i) => ({h, at: x0[i], n: h.name})).sort((a, b) => b.at[0] - a.at[0]), X0 = L[0].at[0], span = C[0] - X0; if (span < 6) return null;
  const thing = [...d.props, ...d.objs, ...(d.vobjs || [])].filter(p => SIGHT.test(p.type) && Math.hypot(p.x - C[0], p.y - C[1]) < 6).sort((a, b) => Math.hypot(a.x - C[0], a.y - C[1]) - Math.hypot(b.x - C[0], b.y - C[1]))[0], G = thing ? [thing.x, thing.y] : [C[0] + 6, C[1] - 3];
  const on = (f, back = 0, y = 0, gap = .9) => { const x = X0 + span*f - back; return free([x, road(x) + y], gap); }, home = h => ({at: [h.x, h.y]}), lane = i => i % 2 ? .6 : -.5, put = (q, stops, late, v) => { W[q.h.id] = {stops: [{at: q.at}, ...stops, home(q.h)], late, v: v ? Y.v*v : 0}; };
  const eye = L.slice().sort((a, b) => (/ranger|rogue/.test(a.h.cls) ? 0 : 1) - (/ranger|rogue/.test(b.h.cls) ? 0 : 1))[0], rest = L.filter(q => q !== eye);
  let D = null; if (kind === 'hush') L.forEach((q, i) => put(q, [{at: on(.6, (i >> 1)*1.6 + (i % 2)*.7, lane(i)*1.2), wait: QUIET.breath, slack: true, face: G}], .5 + (N - 1 - i)*.25));
  else if (kind === 'close') L.forEach((q, i) => { const w = i/N*6.28 + .8, r = N < 3 ? .7 : .75 + N*.09, c = f => { const x = X0 + span*f - 1; return free([x + Math.cos(w)*r, road(x) + Math.sin(w)*r], .85); }, out = f => { const x = X0 + span*f - 1; return [x + Math.cos(w)*9, road(x) + Math.sin(w)*9]; }; put(q, [{at: c(.38), wait: .9, pose: i === 1 ? 'hold' : 0, face: out(.38)}, {at: c(.72), wait: 1.2, slack: true, pose: i % 3 === 2 ? 'look' : 0, face: out(.72)}], .4 + i*.12); });
  else if (kind === 'halt') L.forEach((q, i) => put(q, [{at: on(.5, i*1.35, (i % 2 ? 1 : -1)*(1 + (i >> 1)*.3), 1.1), wait: 2.6 - (i ? 0 : .8), slack: true, pose: REST[(i + Math.floor(h01(5)*6)) % 6], face: i ? [X0 + span*.5 - 1.5, road(X0 + span*.5)] : G}], .4 + (N - 1 - i)*.2));
  else if (kind === 'file') L.forEach((q, i) => put(q, [{at: on(.36, i*1.9, side*1.05)}, {at: on(.8, i*1.9, side*1.05), wait: .7, slack: true, pose: i ? 0 : 'look', face: G}], .3 + (N - 1 - i)*.5));
  else if (kind === 'ahead'){ D = eye; put(eye, [{at: free([G[0] + (C[0] - G[0])*.45 + .6, G[1] + (C[1] - G[1])*.45], 1.1), pose: 'kneel', wait: 1.4, slack: true, face: G}, {at: free([C[0] - 1.8, road(C[0] - 1.8) - .6], .9), pose: 'wave', wait: 1.5, face: [X0, C[1]]}], .3, 1.35); rest.forEach((q, i) => put(q, [{at: on(.42, i*1.6, lane(i)), wait: 1.4, slack: true, pose: i === 1 ? 'look' : 0, face: G}], .3 + (rest.length - 1 - i)*.25)); }
  else if (kind === 'straggler'){ const B = D = L[N - 1]; put(B, [{at: on(.16, (N - 1)*1.4, side*.9), pose: 'kneel', wait: 2.4, slack: true, face: G}], .15, 1.6); L.slice(0, -1).forEach((q, i) => put(q, [{at: on(.66, i*1.6, lane(i)), wait: 1.2, slack: true, pose: i === (N > 2 ? 1 : 0) ? 'wave' : 0, face: [X0 - 6, C[1]]}], .7 + (N - i)*.25)); }
  else if (kind === 'aside'){ D = eye; const f = .62, x = X0 + span*f; put(eye, [{at: free([x, road(x) + side*4], 1)}, {at: free([x + 2.4, road(x + 2.4) + side*3.6], 1), pose: 'point', wait: 1.6, slack: true, face: G}], .3, 1.15); rest.forEach((q, i) => put(q, [{at: on(.6, i*1.6, lane(i)), wait: 1, slack: true, pose: 0, face: [x + 2.4, road(x) + side*4]}], .4 + (rest.length - 1 - i)*.3)); }
  else if (kind === 'passed'){ const k = Math.min(3, N - 1), B = D = L[k], P = L.slice(0, k); put(B, [{at: free([G[0] + (C[0] - G[0])*.55 - .8, G[1] + (C[1] - G[1])*.55], 1), pose: 'look', wait: 1.4, slack: true, face: G}], .3); P.forEach((q, i) => { const x = C[0] + 1 + (k - 1 - i)*1.1; put(q, [{at: free([x, road(x) + lane(i)], .9), wait: .7, slack: true, face: [C[0] - 3, C[1]]}], .3 + i*.25); });
    L.slice(k + 1).forEach((q, i) => put(q, [{at: on(.8, i*1.4, lane(i)), wait: .5, slack: true, face: G}], .4 + i*.25)); }
  else return null;
  const P = finish(Y, W, {}, kind, null); if (!P) return null; if (kind === 'hush'){ const S = Object.values(P.at).map(q => q.filter(z => z.at).pop()); if (Math.min(...S.map(q => q.t1)) - Math.max(...S.map(q => q.t0)) < QUIET.breath) return null; }      // (all of them still at once, or it is no hush)
  if (D) P.run = D.h.id; P.say = hashSeed('quietsay', Y.q.seed, kind) % 100 < QUIET.talk*100 && kind !== 'hush' && !STILL.has(id) && N > 1 ? 'q' + kind : null; P.sayAt = {passed: end*.5, straggler: end*.32, aside: end*.42, ahead: end*.4, halt: end*.3}[kind] || 1.2; return P; }
