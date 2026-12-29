/* Coming into a bout, a deck, a place (after 460; the user, 28 Dec: "instances where people walk from left to right to
   start the event, always the same movements in a different skin"): more beginnings for view/entrance.js, for the scenes
   that are settled first and still all began with one walk in from the same side: the tourney's bouts and its beast, the
   King's Lists, the Games' final, a fight on a river boat or at sea, customs on the quay, an old ruin or a sea cave
   looked into, the deep seam, the stages of an epic journey. The scene underneath is never touched: each comes to the
   very spot it has them on, at the moment it goes on. View only; nothing is saved.
     gates    both sides in by their own gates at once, a hand up to the stands
     salute   by way of the King's stand, a bow, then to their places
     lap      round by the rail past the crowd, waving
     called   out one after another as they are called, the rest waiting at the gate
     early    there already, loosening up, as the other side comes in
     eyeing   the archer walks out to look at the butt and reads the ground, then back to the line
     hail     by way of those watching, a wave for them
     string   at the string behind the line, up when it is right
     huddle   heads together at the gate, then out at a jog
     loosed   there already, and the beast let in by its own gate
     aboard   about the deck at rest, up as the word goes round
     hands    lending the crew a hand
     rail     along the rail, looking out over the water
     scout    one goes ahead and looks, waves the rest on
     strung   strung out along the way, the first waiting for the last
     spread   each off to look at something, then together
     twoways  in two halves round what stands there
     breather already sat for a breather, up and on */
import { passable } from '../sim/path.js';
const LISTS = ['gates', 'salute', 'lap', 'early', 'huddle'], DECK = ['aboard', 'hands', 'rail'], PLACE = ['scout', 'strung', 'spread', 'twoways', 'breather'];
export const ARRIVE = {lists: LISTS, gamesfinal: LISTS, joust: LISTS, tourneymelee: LISTS, tourney: ['gates', 'salute', 'lap', 'called', 'early', 'huddle'], tourneybeast: ['loosed', 'huddle', 'called', 'salute'],
  pirates: DECK, seabeast: DECK, harbourtoll: ['strung', 'breather', 'twoways', 'spread'], gullrock: ['strung', 'breather', 'twoways', 'spread'], tourneybutts: ['early', 'eyeing', 'hail', 'string'], explore_manor: PLACE, explore_seacave: PLACE, explore_chapel: PLACE, seam: ['strung', 'spread', 'breather'],
  'epic:leg': PLACE, 'epic:set': ['scout', 'strung', 'spread', 'twoways'], 'epic:haven': ['strung', 'scout', 'twoways'], 'epic:after': ['spread', 'breather', 'strung'], 'epic:approach': ['scout', 'spread', 'twoways']};
const QUAY = new Set(['gullrock', 'harbourtoll']);      // (by the water: its own talk)
export const PLACES = new Set(Object.values(ARRIVE).flat());
/* what they talk of on the way in, by where they are (sim/talklines/enter1.js); one on their own says nothing */
export const sayOf = kind => LISTS.includes(kind) || kind === 'called' || kind === 'loosed' ? 'bout' : DECK.includes(kind) ? 'deck' : 'way';
const SEAT = ['sit', 'mend', 'eatsit', 'sipsit', 'look', 'wipe'], LOOSE = ['stretch', 'mend', 'look', 'kneel', 'wipe', 'hold'], HANDS = ['haul', 'sweep', 'mend', 'sack', 'wipe', 'look'], EYES = ['search', 'look', 'kneel', 'point', 'study', 'look'];

/* a side's own ground before a bout: a rank of three at most and another behind it, a name's width between them; how far each
   is from where the scene has them (view/entrance.js drawnUp), or null where the field has no room for it */
export const DRAWN = {wide: 3, deep: 3.4};
export function drawUp(d, H, B){ const out = {}, mid = L => [L.reduce((a, h) => a + h.x, 0)/L.length, L.reduce((a, h) => a + h.y, 0)/L.length], ok = p => passable(d, Math.floor(p[0]), Math.floor(p[1]));
  for (const [L, O] of [[H, B], [B, H]]){ const n = L.length; if (n < 2 || !O.length) continue; const c = mid(L), g = mid(O), l = Math.hypot(g[0] - c[0], g[1] - c[1]) || 1, f = [(g[0] - c[0])/l, (g[1] - c[1])/l], m = n > 3 ? Math.ceil(n/2) : n, back = n > m ? DRAWN.deep : 0;
    const S = L.map((_, i) => { const r = i < m ? 0 : 1, k = r ? n - m : m, w = ((r ? i - m : i) - (k - 1)/2 + (r && k === m ? .5 : 0))*DRAWN.wide, a = back*(.5 - r); return [c[0] + f[0]*a - f[1]*w, c[1] + f[1]*a + f[0]*w]; }); if (!S.every(ok)) return null;
    const left = S.slice(); for (const h of L){ const q = left.sort((a, b) => Math.hypot(a[0] - h.x, a[1] - h.y) - Math.hypot(b[0] - h.x, b[1] - h.y)).shift(); out[h.id] = [q[0] - h.x, q[1] - h.y]; } }
  return out; }

export function arrive(Y, kind, other, finish){ const {d, sp, end, H, N, B, M, C, G, x0, v, h01, free} = Y, W = {}, F = {};
  const S0 = [x0.reduce((a, p) => a + p[0], 0)/N, x0.reduce((a, p) => a + p[1], 0)/N], ang = (a, b) => Math.atan2(a[1] - b[1], a[0] - b[0]), from = (a, r, c = C) => [c[0] + Math.cos(a)*r, c[1] + Math.sin(a)*r], room = N > 1 && sayOf(kind) === 'bout' ? drawUp(d, H, B) : null, home = h => { const q = room && room[h.id]; return {at: q ? [h.x + q[0], h.y + q[1]] : [h.x, h.y]}; }, side = (h01(1) < .5) !== !!other ? -1 : 1, turn = Math.floor(h01(5)*6), start = i => [x0[i][0], x0[i][1]];
  const a0 = ang(S0, C), mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k], king = sp.king || sp.north || C, far = Math.min(13, v*end*.95), rivals = f => { for (const q of B) F[q.id] = f(q, B.indexOf(q)); };
  // the other side's gate is behind where they stand, seen from ours
  const theirs = M ? Y.free(from(ang([M.x, M.y], S0), 3.2, [M.x, M.y]), .1) : null, theirIn = (q, i, k = 2.6) => ({stops: [{at: free([theirs[0] + (i % 2)*1.1 - .5, theirs[1] + (i >> 1)*1.1 - .5], .9)}, home(q)], v, late: Math.max(.4, end - k - i*.5 - 3)}); let eye = null;
  if (kind === 'gates') { H.forEach((h, i) => { W[h.id] = {stops: [{at: start(i)}, {at: free(mix(start(i), [h.x, h.y], .55), 1.5), pose: i % 3 === 2 ? 'cheer' : 'wave', wait: 1.6 + (i % 3)*.3, face: king}, home(h)], late: .5 + (i % 4)*.35}; }); if (M) rivals((q, i) => ({stops: [theirIn(q, i).stops[0], {at: [q.x, q.y], pose: 'wave', wait: 2.4, face: king}, home(q)], v, late: 1.4 + i*.4})); }
  else if (kind === 'salute') H.forEach((h, i) => { W[h.id] = {stops: [{at: start(i)}, {at: free([king[0] + (i % 2)*1.5 - (N > 1 ? .75 : 0) + (S0[0] - king[0])*.08, king[1] + (i >> 1)*1.4 + 1], 1.2), pose: 'bow', wait: 1.8, face: from(ang(king, C), 12, king)}, home(h)], v: v*1.25, late: .4 + (i % 4)*.3}; });
  else if (kind === 'lap'){ const R = sp.south || C; H.forEach((h, i) => { W[h.id] = {stops: [{at: start(i)}, {at: free([R[0] + (i % 2)*1.3 - 1.4, R[1] - (i >> 1)*1.2 - .6], 1.1), pose: i % 2 ? 'cheer' : 'wave', wait: 1.4 + (i % 2)*.4, face: from(ang(R, C), 12, R)}, home(h)], v: v*1.35, late: .4 + (i % 4)*.35}; }); }
  else if (kind === 'called'){ if (N < 2) return null; H.forEach((h, i) => { const gap = Math.min(1.9, (end - 5)/N); W[h.id] = {stops: [{at: free([S0[0] + (i % 2)*1.4 - .7, S0[1] + (i >> 1)*1.4 - .7], 1.1), pose: LOOSE[(i + turn) % 6], face: G}, {at: free(mix(S0, [h.x, h.y], .7), 1.2), pose: 'wave', wait: .8, face: king}, home(h)], v: v*1.3, late: .4 + (N - 1 - i)*gap}; }); }
  else if (kind === 'early' || kind === 'loosed'){ H.forEach((h, i) => { W[h.id] = {stops: [{at: free([h.x + Math.cos(a0 + i*1.9)*1.6, h.y + Math.sin(a0 + i*1.9)*1.6], 1.2), pose: LOOSE[(i + turn) % 6], face: G}, home(h)], late: end*(kind === 'loosed' ? .3 : .22) + (i % 4)*.3}; }); if (M) rivals((q, i) => kind === 'loosed' ? {stops: [{at: free(from(ang([M.x, M.y], S0), 11, [M.x, M.y]), .1)}, home(q)], v: v*1.4, late: .8} : theirIn(q, i)); }
  else if (kind === 'eyeing') H.forEach((h, i) => { W[h.id] = {stops: [{at: start(i)}, {at: free(mix([h.x, h.y], G, .42), .9), pose: 'kneel', wait: 1.6, face: G}, home(h)], v: v*1.5, late: .3}; });
  else if (kind === 'hail'){ const R = sp.shootB || sp.south || C; H.forEach((h, i) => { W[h.id] = {stops: [{at: start(i)}, {at: free([R[0] + side*3, R[1]], 1), pose: 'wave', wait: 1.6, face: R}, home(h)], v: v*1.3, late: .3}; }); }
  else if (kind === 'string') H.forEach((h, i) => { const s = free(from(a0 + side*.8, 2.6), 1); W[h.id] = {stops: [{at: s, pose: 'mend', face: G}, {at: s, pose: 'stretch', wait: 1.4, face: G}, home(h)], late: end*.3}; });
  else if (kind === 'huddle') H.forEach((h, i) => { const c = [S0[0] + (C[0] - S0[0])*.12, S0[1] + (C[1] - S0[1])*.12]; W[h.id] = {stops: [{at: N < 2 ? start(i) : free(from(i/N*6.28, .95 + N*.06, c), .9), pose: N < 2 ? 'kneel' : i ? 'look' : 'point', face: N < 2 ? G : c}, home(h)], v: v*1.55, late: .5 + (i % 4)*.25}; });
  else if (kind === 'aboard' || kind === 'hands' || kind === 'rail'){ const R = kind === 'rail' ? [sp.rail, sp.bow, sp.stern, sp.rail, sp.bow, sp.stern] : [sp.stern, sp.bow, sp.mid, sp.rail, sp.stern, sp.bow], P = kind === 'aboard' ? SEAT : kind === 'hands' ? HANDS : ['look', 'leanon', 'point', 'look', 'leanon', 'look'];
    H.forEach((h, i) => { const s = R[i % 6] || C, at = free([s[0] + (i > 2 ? 1.4 : 0), s[1]], 1.2); W[h.id] = {stops: [{at, pose: P[(i + (kind === 'rail' ? 0 : turn)) % 6], face: kind === 'rail' ? [s[0], s[1] + 9] : kind === 'aboard' && i % 2 ? C : [at ? at[0] + 4 : 0, at ? at[1] - (i % 2 ? 4 : -4) : 0]}, home(h)], late: Math.max(.3, end*.12) + (i % 4)*.35}; }); eye = C; }
  else if (kind === 'scout'){ if (N < 2) return null; const A = H.slice().sort((a, b) => (/ranger|rogue/.test(a.cls) ? 0 : 1) - (/ranger|rogue/.test(b.cls) ? 0 : 1))[0], rest = H.filter(h => h !== A);
    W[A.id] = {stops: [{at: free(from(a0, far*.75))}, {at: free(from(a0 + Math.PI, 1.8)), pose: 'kneel', wait: 2.2, face: G, v: 1.35}, {at: free([A.x, A.y], .1), pose: 'wave', wait: 1.6, face: S0}, home(A)], late: 2.2}; rest.forEach((h, i) => { W[h.id] = {stops: [{at: free(from(a0 + ((i % 2) - .5)*.25, Math.min(far, 6 + (i >> 1)*1.3)), 1.2), pose: i % 2 ? 'look' : 'hold', face: C}, home(h)], late: .4 + (i % 3)*.4}; }); }
  else if (kind === 'strung') H.forEach((h, i) => { W[h.id] = {stops: [{at: free(from(a0, Math.min(far, 5 + i*2.6)), 1.2)}, Object.assign(home(h), i > N - 2 && N > 1 ? {v: 1.5} : {})], late: .3 + (N - 1 - i)*Math.min(1.3, end*.5/N)}; });
  else if (kind === 'spread') H.forEach((h, i) => { const w = a0 + side*(i + .5)/N*4.4 - side*2.2; W[h.id] = {stops: [{at: free(from(a0 + (i % 2 ? .12 : -.12), Math.min(far, 7 + (i >> 1)*1.4)), 1.2)}, {at: free(from(w, 3.8 + (i % 2)*1.4), 1.6), pose: EYES[(i + turn) % 6], wait: 2 + (i % 3)*.6, face: from(w, 12)}, home(h)], late: .5 + (i % 4)*.4}; });
  else if (kind === 'twoways'){ if (N < 2) return null; H.forEach((h, i) => { const g = i % 2 ? 1 : -1; W[h.id] = {stops: [{at: free(from(a0 + g*.35, Math.min(far, 8 + (i >> 1)*1.5)), 1.2)}, {at: free(from(a0 + g*1.75, 4.2 + (i >> 1)*1.2), 1.2), pose: i < 2 ? 'look' : 0, wait: i < 2 ? .9 : .5, face: C}, home(h)], late: .5 + (i >> 1)*.5}; }); }
  else if (kind === 'breather') H.forEach((h, i) => { const c = from(a0, .8); W[h.id] = {stops: [{at: free(from(a0 + i/N*6.28, 1.7 + N*.12, c), 1.2), pose: SEAT[(i + turn) % 6], face: c}, home(h)], late: end*.25 + (i % 4)*.4}; });
  else return null;
  const P = finish(Y, W, F, kind, eye); if (P && room) P.room = room; if (P){ P.say = N > 1 ? QUAY.has(Y.q.scene.id) ? 'quay' : sayOf(kind) : null; if (P.say === 'quay') P.sayAt = .5; } return P; }
