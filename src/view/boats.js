/* Boats that sit in the water and are sailed (29 Dec, the user: "relook into how vessels behave and its shading fits").
   View only, nothing here is saved or read by the sim.
   The hulls: every vessel is built from one hull (hullOf: a plan of a transom, a full middle and a fine bow, flared sides,
   a sheer rising to the ends, planks lapped along it, a tarred foot, a painted top strake), true to a person's size
   (view/propart.js: a cell is about 1.3 m), and may point any of thirty-two ways. They are painted by the props' own
   ray-caster, so the same sun lights a hull, its sail and the houses behind it, with its water mode (md.water: a dark wet
   band, no hard line at the waterline, the hull's broken reflection and its still shade on the water). A boat's near side
   is a picture of its own (B.near), laid over whoever sits in her.
   KINDS: row a rowing boat (4 m), coble an open fishing boat under a lugsail (6.5 m), lugger a decked two-master (9 m),
   coaster a small trading ship (12.5 m), punt a flat fen boat (5 m). State 0 lying still (oars shipped inside, sail
   lowered and stowed along her), 1 under sail (or her oars out, drawn by view/fleet.js), 2 the sail half way up. */
import { box, cyl, rod, obox, polyOf, norm3, paintModelSteps, PAINTED, PROP_K as K } from './propart.js';
import { clothOf, draft, SET } from './sails.js';
import { PixelLru } from '../gfx/lru.js';

export const BOATS = {
  pram: {L: 1.92, b: .43, T: 5, bow: 1.6, stern: .8, floor: 1.4, oars: .62},
  row: {L: 3, b: .56, T: 6.5, bow: 3, stern: 1.6, floor: 1.6, oars: 1, crew: [[-.95, 0, 2.5, 'steer'], [-.05, 0, 2.5, 'row']]},
  fenpunt: {L: 1.94, b: .3, T: 4, bow: 1.2, stern: 1.2, floor: 1, flat: true, pole: .8},
  punt: {L: 3.7, b: .42, T: 4, bow: 1.4, stern: 1.4, floor: 1, flat: true, crew: [[-1.35, 0, 1.5, 'pole']]},
  /* the Hundred Meres' own (more, view/fleet.js SETS.mere): the reed punt home with her load, the post's punt with its
     letters in a dry box, and the church boat, long, narrow and pulled by whoever is going to church */
  reedpunt: {L: 3.7, b: .46, T: 4.4, bow: 1.6, stern: 1.6, floor: 1, flat: true, load: 'reed', crew: [[-1.5, 0, 1.5, 'pole']]},
  stallboat: {L: 3.8, b: .62, T: 5.4, bow: 4.4, stern: 3.2, floor: 2, bare: true},
  postpunt: {L: 3.7, b: .42, T: 4.4, bow: 1.8, stern: 1.4, floor: 1, flat: true, load: 'post', crew: [[-1.4, 0, 1.5, 'pole']]},
  churchboat: {L: 5.8, b: .56, T: 6, bow: 5.4, stern: 4.4, floor: 1.6, oars: 1, banks: [-1.35, -.45, .45, 1.35], crew: [[-2.2, 0, 2.5, 'steer'], [-1.2, .1, 2.5, 'row'], [-.3, -.1, 2.5, 'row'], [.6, .1, 2.5, 'row'], [1.5, -.1, 2.5, 'row']]},
  mereferry: {L: 4.7, b: .8, T: 5, bow: 1.6, stern: 1.6, floor: 3, flat: true, load: 'rails', bare: true},
  smack: {L: 2.94, b: .48, T: 7.5, bow: 3.6, stern: 1.6, floor: 2, masts: [[.5, 54, 1.7]]},
  gullsmack: {L: 3.86, b: .82, T: 10, bow: 5, stern: 2.4, floor: 3.4, masts: [[.95, 74, 2.3]]},
  coble: {L: 5, b: .84, T: 9, bow: 6, stern: 2, floor: 2.4, masts: [[.75, 68, 2.5]], crew: [[-1.8, 0, 3.5, 'steer'], [-.55, .3, 3.5, 'sit']]},
  barge: {L: 5.7, b: 1.22, T: 11, bow: 5, stern: 3, floor: 4.4},
  lightship: {L: 7.3, b: 1.04, T: 17, bow: 7, stern: 4, floor: 14, deck: true, bare: true},
  lugger: {L: 6.8, b: 1.08, T: 12, bow: 7, stern: 3, floor: 8.4, deck: true, masts: [[1.5, 92, 3.1], [-2.2, 58, 1.7]], crew: [[-2.75, 0, 8.4, 'steer'], [.1, .45, 8.4, 'stand'], [2.5, -.1, 8.4, 'look']]},
  coaster: {L: 9.4, b: 1.5, T: 16, bow: 9, stern: 6, floor: 11.5, deck: true, masts: [[1.1, 132, 4.6]], hold: true, crew: [[-3.9, .15, 11.5, 'steer'], [-1.6, 1, 11.5, 'stand'], [3.1, .1, 11.5, 'look']]}
};
export const WAYS = 32;
/* the look of a hull, by v: its planks, its top strake, its sail */
const LOOKS = [['tarred', 'cream', 'sailtan'], ['strake', 'blue', 'sailwhite'], ['tarred', 'red', 'sailtan'], ['strake', 'green', 'sailwhite'], ['tarred', 'ochre', 'sailwhite'], ['strake', 'red', 'sailtan'], ['strake', 'cream', 'sailochre'], ['tarred', 'blue', 'sailtan']];
export const LOOK_N = LOOKS.length;

/* the plan of a hull: half its beam along its length, stern to bow (convex) */
const planOf = Q => Q.flat ? [[-.5, .62], [-.36, .96], [.36, .96], [.5, .5]] : [[-.5, .62], [-.3, .92], [0, 1], [.18, .94], [.33, .68], [.43, .38], [.5, .03]];
export const beamAt = (kind, u) => { const Q = BOATS[kind], P = planOf(Q), a = u/Q.L; for (let i = 1; i < P.length; i++) if (a <= P[i][0]) return Q.b*(P[i - 1][1] + (P[i][1] - P[i - 1][1])*(a - P[i - 1][0])/(P[i][0] - P[i - 1][0])); return 0; };

export function boatModel(kind, look, state, way){ const th = way*2*Math.PI/WAYS, R = Math.ceil(BOATS[kind].L + .6)/2;
  return {w: 2*R, h: 2*R, solids: boatSolids(kind, look, state, R, R, th), seed: 31 + look, water: true, near: true, rigNear: Math.cos(th) + Math.sin(th) > .15}; }
/* a boat's solids with her middle at cx, cy and her bow the way th points */
export function boatSolids(kind, look, state, cx, cy, th){
  const Q = BOATS[kind], c = Math.cos(th), s = Math.sin(th), S = [], [hm, pm, sm] = look === LOOK_N ? ['crimson', 'cream', 'sailtan'] : LOOKS[look % LOOK_N];
  const X = (u, v) => [cx + u*c - v*s, cy + u*s + v*c], P3 = (u, v, z) => [...X(u, v), z], plan = planOf(Q).map(([u, w]) => [u*Q.L, w*Q.b]), FL = Q.flat ? .25 : .5;
  const bbOf = (u0, u1, w, z0, z1) => { const C = [X(u0, -w), X(u0, w), X(u1, -w), X(u1, w)]; return [Math.min(...C.map(q => q[0])), Math.min(...C.map(q => q[1])), z0, Math.max(...C.map(q => q[0])), Math.max(...C.map(q => q[1])), z1]; };
  const plane = (nu, nv, nz, u, v, z) => { const N = norm3([nu*c - nv*s, nu*s + nv*c, nz]), p = X(u, v); return [...N, N[0]*p[0]*K + N[1]*p[1]*K + N[2]*z]; };
  /* one length of the hull, u0 to u1, its top z0 to z1 at its ends, from the height zb up, its sides moved out by gr */
  const part = (u0, u1, zt0, zt1, zb, gr, m, o) => { const pl = [plane(-1, 0, 0, u0, 0, 0), plane(1, 0, 0, u1, 0, 0), plane(0, 0, -1, 0, 0, zb), plane(-(zt1 - zt0)/((u1 - u0)*K), 0, 1, u0, 0, zt0)];
    for (let i = 1; i < plan.length; i++){ const [ua, wa] = plan[i - 1], [ub, wb] = plan[i], l = Math.hypot(ub - ua, wb - wa), nu = -(wb - wa)/l, nv = (ub - ua)/l; for (const sg of [1, -1]) pl.push(plane(nu, nv*sg, -FL, ua + nu*gr, (wa + nv*gr)*sg, Q.T)); }
    return polyOf(pl, bbOf(u0, u1, Q.b + .12 + gr, zb, Math.max(zt0, zt1)), m, o); };
  const U = [-Q.L/2, -Q.L*.2, Q.L*.2, Q.L/2], Z = [Q.T + Q.stern, Q.T, Q.T, Q.T + Q.bow];
  /* a skin of the hull between two heights measured from its top (dz0 up to dz1), or from the water (base) */
  const hollow = (gr, z) => [0, 1, 2].map(i => part(U[i] - (i ? .01 : gr), U[i + 1] + (i === 2 ? gr : .01), 90, 90, z, gr, 'oak')), core = hollow(-.05, Q.floor), room = hollow(-.095, Q.floor);
  const skin = (gr, m, below, zb, o, inner = core) => { for (let i = 0; i < 3; i++){ const a = Z[i] - below[0], b = Z[i + 1] - below[0]; S.push(part(U[i] - (i ? 0 : gr), U[i + 1] + (i === 2 ? gr : 0), a, b, zb, gr, m, Object.assign({hull: 1, cut: below[1] == null ? inner : inner.concat([part(U[i] - .2, U[i + 1] + .2, Z[i] - below[1] - (Z[i + 1] - Z[i])*.2/(U[i + 1] - U[i]), Z[i + 1] - below[1] + (Z[i + 1] - Z[i])*.2/(U[i + 1] - U[i]), -9, .3, m)])}, o))); } };
  skin(0, hm, [0, null], 0);
  skin(-.03, Q.flat ? 'oak' : 'wood', [.4, null], Q.floor - .5, {noLine: true, hull: 0}, room); for (let i = 0; i < 3; i++) S.push(part(U[i], U[i + 1], Q.floor + .3, Q.floor + .3, 0, -.03, Q.deck ? 'grey' : 'wood', {noLine: true}));      // her lining, and her deck or floor boards
  if (!Q.flat){ skin(.014, pm, [.9, Q.T > 11 ? 4.2 : 3.2], 0, {noLine: true}, hollow(-.02, Q.floor)); skin(.035, 'oak', [0, 1.3], 0, {noLine: true}, room); }      // the painted top strake, the gunwale
  const bar = (u0, v0, u1, v1, z, w, h, m, o) => { const l = Math.hypot(u1 - u0, v1 - v0)/2, a = [(u1 - u0)/(2*l), (v1 - v0)/(2*l)], ax = [a[0]*c - a[1]*s, a[0]*s + a[1]*c, 0]; S.push(obox(P3((u0 + u1)/2, (v0 + v1)/2, z + h/2), ax, [-ax[1], ax[0], 0], [0, 0, 1], l*K, w*K/2, h/2, m, o)); };
  const pole = (a, b, r, m, o) => S.push(rod(P3(...a), P3(...b), r, m, Object.assign({noLine: r < .8}, o)));
  if (!Q.flat){ const [ua, wa] = plan[plan.length - 2], [ub, wb] = plan[plan.length - 1], rake = FL*Q.T/K*Math.hypot(ub - ua, wb - wa)/(wa - wb); pole([Q.L/2 - .02 - rake, 0, 0], [Q.L/2 + .05, 0, Q.T + Q.bow + 2.6], 1.1, 'oak', {hull: 1, noLine: true}); bar(-Q.L/2 - .16, 0, -Q.L/2, 0, 0, .07, Q.T + Q.stern - 1, 'oak', {hull: 1}); pole([-Q.L/2 - .06, 0, Q.T + Q.stern + 1], [-Q.L/2 + (Q.deck ? 1.1 : .6), 0, Q.T + Q.stern + 1.8], .7, 'wood'); }      // the stem, the rudder, the tiller
  const w = u => beamAt(kind, u) - .12;
  if (!Q.deck && !Q.flat) for (const u of Q.banks ? Q.banks.map(q => (q + .15)/Q.L).concat(-.38) : [-.35, -.05, .24]) bar(u*Q.L, -w(u*Q.L), u*Q.L, w(u*Q.L), Q.T - 3.2, .2, 1, 'wood', {noLine: true});      // the thwarts
  if (Q.oars && !state) for (const v of [-.16, .16]){ const o = Q.oars; pole([-o, v, Q.T - 1.4], [o, v*1.1, Q.T - 1.2], .5, 'newwood'); bar(o*.7, v*1.1, o*1.12, v*1.1, Q.T - 1.5, .13, .6, 'newwood', {noLine: true}); }      // the oars shipped inside
  if (Q.load === 'reed') for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k; i++) pole([-.85 + k*.1, -.27 + k*.09 + i*.18, 3.4 + k*3.4], [1.35 - k*.12, -.27 + k*.09 + i*.18, 3.8 + k*3.4], 2.1, ['thatch', 'straw', 'thatch', 'bark'][(i*3 + k*2) % 4], {noLine: true}), pole([1.3 - k*.12, -.27 + k*.09 + i*.18, 3.8 + k*3.4], [1.56 - k*.1 + (i*7 + k*5) % 4*.06, -.3 + k*.09 + i*.2, 4.2 + k*3.2], 1.5, i % 2 ? 'hay' : 'bark', {noLine: true});
  if (Q.load === 'reed') for (const x of [-.45, .8]) pole([x, -.36, 5], [x, 0, 12.6], .6, 'rope', {noLine: true}), pole([x, 0, 12.6], [x, .36, 5], .6, 'rope', {noLine: true});      // the cut reed, laid along her in sheaves and tied down, its dark heads out over the bow
  else if (Q.load === 'post'){ bar(-.45, 0, .4, 0, 1.4, .5, 7, 'cblue'); bar(-.5, 0, .45, 0, 8.4, .6, 1.4, 'whitewash', {noLine: true}); bar(.75, 0, 1.15, 0, 1.4, .36, 4.4, 'sackcloth', {noLine: true}); pole([1.5, 0, 3], [1.5, 0, 19], .4, 'pale'); bar(1.2, 0, 1.5, 0, 14, .03, 5, 'red', {noLine: true}); }      // the letters in their dry box, her flag
  else if (Q.load === 'rails') for (const v of [-.7, .7]){ pole([-1.8, v, 12], [1.8, v, 12], .8, 'oak'); for (const u of [-1.7, -.6, .6, 1.7]) pole([u, v, 3], [u, v, 12], .8, 'oak'); }      // a flat ferry's side rails
  if (Q.flat && !Q.bare){ if (look & 1 && !Q.pole && !Q.load){ bar(.2, -.05, 1.2, .05, 1, .5, 7, 'straw'); bar(.3, 0, 1.1, 0, 8, .36, 2, 'hay', {noLine: true}); } if (!state) pole([-(Q.pole || 1.4), .2, 4.4], [Q.pole || 1.7, .1, 5.2], .55, 'oak'); }
  if (Q.deck && !Q.bare){ bar(-Q.L*.42, 0, -Q.L*.27, 0, Q.floor, Q.b*.9, 7, 'oak'); bar(-Q.L*.425, 0, -Q.L*.265, 0, Q.floor + 7, Q.b, 1.2, hm === 'tarred' ? 'strake' : 'wood', {noLine: true}); }      // the little house aft
  if (Q.hold){ bar(-1.7, 0, .3, 0, Q.floor, 1.5, 3.6, 'oak'); bar(-1.65, 0, .25, 0, Q.floor + 3.6, 1.36, 1, 'canvas', {noLine: true}); for (const u of [-1.2, -.7, -.2]) bar(u, -.76, u, .76, Q.floor + 3.4, .06, 1.6, 'oak', {noLine: true}); bar(2, -.5, 2.5, -.5, Q.floor, .4, 5.5, 'wood'); S.push(cyl(...X(2.3, .55), .2, Q.floor, Q.floor + 7, 'oak')); }
  else if (Q.deck && !Q.bare){ S.push(cyl(...X(.55, -.5), .2, Q.floor, Q.floor + 6, 'oak')); bar(-.6, .1, .2, .1, Q.floor, .7, 2.6, 'wood'); }
  else if (kind === 'coble'){ bar(-.1, 0, .35, 0, 2.4, .7, 4.6, 'straw'); }
  /* the masts: under way the yard is up and the sail drawing, laid off to one side by the wind; lying still the yard and
     its sail are down along her, stowed and tied */
  for (const [u, H, W] of Q.masts || []){ const r = {rig: 1}; pole([u, 0, Q.floor], [u - .05, 0, H], H > 100 ? 2 : 1.4, 'oak', r); S.push(cyl(...X(u - .05, 0), .05, H, H + 2, 'gold', {noLine: true, rig: 1}));
    for (const v of [-1, 1]) pole([u - .25, v*(beamAt(kind, u - .25) - .05), Q.T], [u - .05, 0, H*.9], .3, 'rope', {rig: 1, noShadow: true});
    if (u > 0) pole([Q.L/2, 0, Q.T + Q.bow + 1.5], [u - .05, 0, H*.93], .3, 'rope', {rig: 1, noShadow: true});
    if (state){ const hk = state === 2 ? .55 : 1, z0 = Q.floor + 13, z1 = z0 + (H*.72 - z0)*hk, z2 = z0 + (H*.95 - z0)*hk, off = .32, cu = Math.cos(off), su = Math.sin(off), at = (a, k) => [u + .3 - a*cu, a*su + k];      // a: along the sail from its fore edge
      for (const [a0, a1, k0, k1] of [[0, W*.5, 0, .16], [W*.5, W, .16, .05]]){ const p = at(a0, k0), q = at(a1, k1), l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0])/l, (q[1] - p[1])/l], n = [-d[1], d[0]], zt = a => z1 + (z2 - z1)*a/W, zb = a => z0 + 4*Math.abs(a/W - .5);
        S.push(polyOf([plane(-d[0], -d[1], 0, ...p, 0), plane(d[0], d[1], 0, ...q, 0), plane(n[0], n[1], 0, p[0] + n[0]*.02, p[1] + n[1]*.02, 0), plane(-n[0], -n[1], 0, p[0] - n[0]*.02, p[1] - n[1]*.02, 0),
          plane(-d[0]*(zt(a1) - zt(a0))/(l*K), -d[1]*(zt(a1) - zt(a0))/(l*K), 1, ...p, zt(a0)), plane(d[0]*(zb(a1) - zb(a0))/(l*K), d[1]*(zb(a1) - zb(a0))/(l*K), -1, ...p, zb(a0))], bbOf(Math.min(p[0], q[0]) - .1, Math.max(p[0], q[0]) + .1, Math.max(Math.abs(p[1]), Math.abs(q[1])) + .1, z0 - 1, z2 + 1), sm, {rig: 1, ghost: true})); }      /* (kept for the shade it casts; the canvas itself bends) */
      const set = state === 2 ? SET.half : SET.full; S.push({...clothOf((s, t) => { const a = W*s*(1 + set.roach*Math.sin(t*Math.PI)), z = z0 + 5 - (state === 2 ? 1 : 4)*Math.sin(s*Math.PI); return [...X(...at(a, W*draft(set, s, t, 0, .8))), z + (z1 + (z2 - z1)*s - z)*t]; }, sm, {set, edge: true, reef: state === 2 ? [] : [.22, .42], seam: Math.max(3, Math.round(W*1.6)), ns: 14, nt: 14}), rig: 1});
      const p = at(-.15, 0), q = at(W + .1, .05); pole([...p, z1 - 1], [...q, z2 + 1], 1.1, 'oak', r); pole([...at(W, .05), z0 + 2], [-Q.L*.42, .2, Q.T + 2], .3, 'rope', {rig: 1, noShadow: true}); }
    else { const z = Q.floor + (Q.hold ? 13 : 9), a = Math.min(W*.85, u + Q.L*.42); pole([u + .35, .12, z + 1.5], [u - a, .12, z + 3], 1, 'oak'); pole([u + .15, .14, z + .3], [u - a + .2, .14, z + 1.8], 2.4, sm); for (let k = 1; k < 5; k++) pole([u - a*k/5 + .05, .14, z + .8 + 1.4*k/5], [u - a*k/5 - .02, .14, z + .8 + 1.4*k/5], 2.75, 'rope', {noLine: true}); } }
  return S; }

/* the pictures, kept: at most about 2.4 million pixels (10 MB); painted a slice at a time, the nearest way painted
   already standing in meanwhile */
const KEPT = new PixelLru('boats 3D', 2.4e6, A => A.px*(A.near ? 2 : 1) + (A.sh ? A.sh.cv.width*A.sh.cv.height : 0));
const keyOf = (kind, look, state, way) => kind + ':' + look + ':' + state + ':' + way;
export function* boatSteps(kind, look, state, way){ const k = keyOf(kind, look, state, way); let A = KEPT.get(k); if (A) return A; PAINTED.k = 'boat ' + k; A = yield* paintModelSteps(boatModel(kind, look, state, way)); A.mid = A.w/2; KEPT.set(k, A); return A; }
export function boatArt(kind, look, state, way){ const g = boatSteps(kind, look, state, way); let r; while (!(r = g.next()).done); return r.value; }
export const boatReady = (kind, look, state, way) => KEPT.has(keyOf(kind, look, state, way));
export const wayOf = a => ((Math.round(a*WAYS/(2*Math.PI)) % WAYS) + WAYS) % WAYS;
/* the picture for a boat now, or the nearest way of it that is painted (null: none yet) */
export function boatNow(kind, look, state, way){ for (const d of [0, 1, -1, 2, -2]){ const w = (way + d + WAYS) % WAYS; if (boatReady(kind, look, state, w)) return KEPT.get(keyOf(kind, look, state, w)); } return null; }

/* THE VESSEL A SCENE IS PLAYED ON (view/deckart.js; the coordinator's note of 29 Dec: "bare masts, no sail, no bow wave
   ... its stern reads as a cut-off plank box"). The deck's cells are the scene's (sim/deckmap.js) and never move; round
   them one hull as above: a tucked stern, long sides, a full bow drawn in to the stem, floored inside with planks, F px
   of freeboard between the water and the deck. near 0 what stands behind everyone on the deck (the far side's inside, the
   stern, the floors of bow and stern), near 1 what stands in front of them (the near side from the water up, the stem). */
export const DECKS = {
  riverboat: {F: 4, side: 7, rail: 0, L: 12, B: 4, bow: 2, sheer: 4, hull: 'strake', band: 'red', cap: 'wood', masts: [[7.5, 104, 5.2, 'sailtan', 1.5]], jib: 'sailtan'},
  shipdeck: {F: 7, side: 9, rail: 6, L: 16, B: 5, bow: 3, sheer: 6, hull: 'tarred', band: 'ochre', cap: 'wood', masts: [[8.5, 168, 6.6, 'sailwhite'], [14.5, 146, 4.9, 'sailwhite']], jib: 'sailwhite'}
};
/* her plan at the rail: half her beam along her, stern to stem, in cells from the scene's footprint */
export const deckPlan = kind => { const {L, B, bow} = DECKS[kind], x1 = 1 + L, h = B/2 + .13; return [[.1, h*.66], [.45, h*.86], [1, h], [x1, h], [x1 + bow*.4, h*.84], [x1 + bow*.7, h*.54], [x1 + bow*.9, h*.24], [x1 + bow - .06, .04]]; };
export function deckHull(kind, near, quay){ const Q = DECKS[kind], S = [], {L, B, bow, F} = Q, x1 = 1 + L, W = x1 + bow, mid = B/2, h = mid + .13, T = F + Q.side, sg = near ? 1 : -1;
  const plan = deckPlan(kind), FL = .22;
  const plane = (nx, ny, nz, x, y, z) => { const N = norm3([nx, ny, nz]); return [...N, (N[0]*x + N[1]*y)*K + N[2]*z]; };
  const part = (xa, xb, za, zb, z0, gr, m, o) => { const pl = [plane(-1, 0, 0, xa, 0, 0), plane(1, 0, 0, xb, 0, 0), plane(0, 0, -1, 0, 0, z0), plane(-(zb - za)/((xb - xa)*K), 0, 1, xa, 0, za), plane(0, -sg, 0, 0, mid - (o && o.whole ? 99 : 0)*sg, 0)];
    for (let i = 1; i < plan.length; i++){ const [ua, wa] = plan[i - 1], [ub, wb] = plan[i], l = Math.hypot(ub - ua, wb - wa), nu = -(wb - wa)/l, nv = (ub - ua)/l; for (const q of [1, -1]) pl.push(plane(nu, nv*q, -FL, ua + nu*gr, mid + (wa + nv*gr)*q, T)); }
    return polyOf(pl, [xa, mid - h - .3, z0, xb, mid + h + .3, Math.max(za, zb)], m, o); };
  const U = [.1 - .1, 1, x1, W + .06], Z = [T + Q.sheer*.8, T, T, T + Q.sheer], hol = g => [0, 1, 2].map(i => part(U[i] + (i ? -.01 : quay ? -1 : .16), U[i + 1] + (i < 2 ? .01 : -.1), 200, 200, near ? -9 : F - .5, g, 'oak', {whole: 1})), hollow = hol(-.1);
  const skin = (gr, m, top, bot, z0, o) => { for (let i = 0; i < 3; i++){ const xa = U[i] - (i ? 0 : gr), xb = U[i + 1] + (i === 2 ? gr : 0); S.push(part(xa, xb, Z[i] - top, Z[i + 1] - top, z0, gr, m, Object.assign({cut: bot == null ? hollow : hollow.concat([part(xa - .1, xb + .1, Z[i] - bot, Z[i + 1] - bot, -9, .4, m, {whole: 1})])}, o))); } };
  const foot = near ? -2 : F;      /* (the far side below the deck is behind the deck's own planks) */
  skin(0, Q.hull, 0, null, foot);
  skin(.02, Q.band, 1.2, 4, foot, {noLine: true}); skin(.05, Q.cap, 0, 1.2, foot, {noLine: true});
  if (near) skin(.045, 'oak', T - F + .5, T - F + 2.2, -2, {noLine: true});      // the wale at the deck's height
  else for (const [a, b] of [[.2, 1.02], [x1 - .02, W - .1]]) S.push(part(a, b, F, F, F - 1.2, -.06, 'wood', {noLine: true, whole: 1}));      // the floors of stern and bow, one with the deck
  const at = (x, g = -.05) => { for (let i = 1; i < plan.length; i++) if (x <= plan[i][0]){ const [a, wa] = plan[i - 1], [b, wb] = plan[i]; return mid + sg*(wa + (wb - wa)*(x - a)/(b - a) + g); } return mid; }, zAt = x => x < 1 ? Z[0] + (T - Z[0])*x : x > x1 ? T + Q.sheer*(x - x1)/bow : T;
  if (Q.rail){ for (let x = 1.1; x < W - .4; x += .62) S.push(cyl(x, at(x), .045, zAt(x), zAt(x) + Q.rail, Q.cap, {noLine: true})); for (const [a, b] of [[1, x1], ...[0, 1, 2, 3].map(k => [x1 + bow*k*.23, x1 + bow*(k + 1)*.23])]) S.push(rod([a, at(a), zAt(a) + Q.rail], [b, at(b), zAt(b) + Q.rail], 1, Q.cap)); }
  if (near) for (const [m] of Q.masts) for (const dx of [-.34, 0, .34]) S.push(rod([m + dx - .5, at(m, .06), T - 4], [m + dx - .5, at(m, .02), T + 1.5], .4, 'iron', {noLine: true}));      // the shrouds' irons
  if (near){ S.push(rod([W - .16, mid, 0], [W + .04, mid, T + Q.sheer + 4], 1.4, 'oak'), rod([W - .9, mid, T + Q.sheer + 1], [W + (Q.rail ? 1.5 : .9), mid, T + Q.sheer + 9], 1.3, 'oak')); if (!Q.rail) for (const x of [4, 7.6, 11]) S.push(cyl(x, B + .2, .12, F + 1, F + 6, 'rope', {noLine: true})); }      // the stem and the bowsprit, a riverboat's rope fenders
  else if (!quay){ S.push(polyOf([plane(-1, 0, 0, .12, 0, 0), plane(1, 0, 0, .3, 0, 0), plane(0, -1, 0, 0, mid - h*.7, 0), plane(0, 1, 0, 0, mid + h*.7, 0), plane(0, 0, -1, 0, 0, F), plane(0, 0, 1, 0, 0, Z[0] + (Q.rail ? 5 : 1))], [.12, mid - h*.7, F, .3, mid + h*.7, Z[0] + 5], Q.rail ? 'oak' : Q.hull), rod([.2, mid - h*.7, Z[0] + (Q.rail ? 5.6 : 1.4)], [.2, mid + h*.7, Z[0] + (Q.rail ? 5.6 : 1.4)], 1.1, Q.cap));      // the stern's board and its rail
    S.push(rod([.12, mid, F + Q.side + 2], [1.5, mid + .12, F + Q.side + 1], .9, 'wood'));      // the tiller
    if (Q.rail) for (const v of [-1.2, 1.2]) S.push(cyl(.2, mid + v, .12, Z[0] + 6, Z[0] + 11, 'lampglass', {noLine: true}), cyl(.2, mid + v, .15, Z[0] + 11, Z[0] + 12, 'iron')); }
  return {w: W, h: B, solids: S, water: !!near}; }
/* her rigging (0) and her sails (1 drawing, 2 reefed for a storm, 3 lowered and stowed at the quay, 4 slack in no wind; f which of a flutter's few pictures), each a picture over
   the whole hull, heights from the deck: gaff sails boomed out to the far side, a jib to the bowsprit; every foot of
   canvas well over a head's height, so nobody on the deck is ever behind it */
export function deckRig(kind, state, f = 0){ const Q = DECKS[kind], S = [], mid = Q.B/2, W = 1 + Q.L + Q.bow, B = Q.B, off = .27, o = {noShadow: true}, sin = Math.sin, PI = Math.PI;
  const line = (a, b, r = .3, m = 'rope') => S.push(rod(a, b, r, m, {noLine: r < .8, noShadow: true}));
  const slack = state === 4, set = slack ? SET.slack : state === 2 ? SET.reef : SET.full, FT = 44, reef = state === 2 ? .56 : 1;
  /* a rope that hangs by its own weight when nothing pulls it, drawn tight when the sail does */
  const rope = (a, b, r = .3) => { const sag = slack ? 9 : 0, at = t => [0, 1, 2].map(k => a[k] + (b[k] - a[k])*t - (k === 2 ? sag*4*t*(1 - t) : 0)), n = sag ? 6 : 1; for (let k = 0; k < n; k++) line(at(k/n), at((k + 1)/n), r); };
  Q.masts.forEach(([m, H, len, cloth, my = mid]) => { const tw = slack ? .06 : .2, p = (a, k = 0, t = 0) => { const w = off + tw*t; return [m - .12 - a*Math.cos(w) + k*sin(w), my - a*sin(w) - k*Math.cos(w)]; }, th = (H*.7 - FT)*reef, pk = (H*.93 - FT)*reef, stow = state === 3, z0 = stow ? 40 : FT;
    if (!state){ for (const y of [-.05, B + .05]) for (const dx of [-.34, 0, .34]) line([m + dx, y, Q.side], [m, my, H*.82]); for (const y of [-.05, B + .05]) for (let k = 1; k < 7; k++){ const f = k/9, Y = y + (my - y)*f, z = Q.side + (H*.82 - Q.side)*f; line([m - .34*(1 - f), Y, z], [m + .34*(1 - f), Y, z]); } return; }
    S.push(rod([...p(-.2), z0 - 1.5], [...p(len + .3), z0 - .5], 1.3, 'oak', o)); rope([...p(len*.9), z0 - 1], [m - len*.96, mid, Q.side]);      // the boom and its sheet
    if (stow){ for (let k = 0; k < 6; k++) S.push(rod([...p(len*k/6), z0 + 2.6], [...p(len*(k + .92)/6), z0 + 2.8 - (k > 3 ? .8 : 0)], 3.2 - (k > 3 ? .8 : 0), cloth, o)); S.push(rod([...p(.1), z0 + 6], [...p(len*.8), z0 + 6], 1, 'oak', o)); return; }
    /* the mainsail: laced to the mast and to its gaff, its foot along the boom, its trailing edge a curve */
    const fz = s => FT + 1 + (slack ? sin(s*27)*1.2 - sin(s*PI)*3 : reef < 1 ? 0 : sin(s*PI)*1.5), low = reef < 1 ? 0 : .2;
    S.push(clothOf((s, t) => { const a = .1 + (len - .1)*s*(1 + set.roach*sin(t*PI)) + (.09*Math.abs(sin(t*PI*6)) + .04)*(1 - s), z = fz(s); return [...p(a, len*draft(set, s, t, f, low), t), z + (FT + th + (pk - th)*s - z)*t]; }, cloth, {set, reef: reef < 1 ? [] : [.2, .38], seam: 6}));
    for (let k = 0; k <= 6; k++){ const t = k/6; line([...p(.12, len*draft(set, .01, t, f, low), t), FT + 3 + (th - 3)*t], [m, my, FT + 4 + (th - 3)*t], .4); }      // the hoops that hold it to the mast
    if (reef < 1) for (let k = 0; k < 9; k++){ const a = .2 + (len - .5)*k/9, b = .2 + (len - .5)*(k + 1)/9, r = 2.8 + .4*(k % 2); S.push(rod([...p(a, .05), FT + 1.6], [...p(b, .05), FT + 1.6], r, cloth, o)); line([...p(b, -.03), FT + 3.8], [...p(b, -.03), FT - 1.8], .5); }      // the reefed foot, rolled and tied
    S.push(rod([...p(-.15, 0, 1), FT + th - 1], [...p(len + .15, 0, 1), FT + pk + 2], 1.2, 'oak', o)); line([...p(len*.6, .02, 1), FT + th + (pk - th)*.6], [m, my, H*.95]); });
  const [fm, fH,,, fy = mid] = Q.masts[Q.masts.length - 1], tip = [W + (Q.rail ? 1.4 : .8), mid, Q.side + Q.sheer + 8], T0 = [fm, fy, fH*.9];
  if (!state){ line(T0, tip, .35); line(T0, [W, mid, Q.side + Q.sheer + 3], .35); if (Q.masts[1]) line([Q.masts[0][0], mid, Q.masts[0][1]*.94], T0, .35); line([Q.masts[0][0], Q.masts[0][4] || mid, Q.masts[0][1]*.9], [.3, mid - 1, Q.side + 6], .35); line([Q.masts[0][0], Q.masts[0][4] || mid, Q.masts[0][1]*.9], [.3, mid + 1, Q.side + 6], .35); }
  else if (state !== 3){ /* the jib: up the stay from its tack to its head, the clew drawn aft by its sheet */
    const stay = k => [0, 1, 2].map(i => tip[i] + (T0[i] - tip[i])*k), k0 = Math.min(.4, (FT - 8 - tip[2])/(T0[2] - tip[2])), k1 = state === 2 ? k0 + .46 : .88, a = stay(k0), h = stay(k1), c = [a[0] + (fm - a[0])*.95, mid - .35, FT - 5], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nx = -dy/l, ny = dx/l;
    S.push(clothOf((s, t) => { const w = 1 - t, e = s*(1 + set.roach*sin(t*PI)), g = l*w*draft(set, s, t, f, .5) + (slack ? .12*sin(t*PI)*(1 - s) : 0), at = k => a[k]*w*(1 - e) + h[k]*t + c[k]*w*e; return [at(0) + nx*g, at(1) + ny*g, at(2) - sin(s*PI)*4*w*w]; }, Q.jib, {set, seam: 4}));
    rope(c, [fm - 1.2, mid - B*.42, Q.side]); }
  return {w: W, h: B, solids: S, seed: 7, noShadow: true}; }
/* (one painting of each, however many decks wait for it) */
const RIGGING = new Map();
export function* rigSteps(kind, state, f = 0){ const k = 'rig:' + kind + ':' + state + ':' + f;
  for (;;){ const A = KEPT.get(k); if (A) return A; let j = RIGGING.get(k); if (!j){ PAINTED.k = k; RIGGING.set(k, j = paintModelSteps(deckRig(kind, state, f))); }
    const q = j.next(); if (q.done){ KEPT.set(k, q.value); RIGGING.delete(k); return q.value; } yield; } }
