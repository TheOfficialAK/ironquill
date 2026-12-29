/* The director and the clean screen (the user, 28 Dec: "i like 1, 8, 4, 3"): two buttons in one corner of every world
   view. HIDE takes every button and card off the screen: names, talk and damage numbers stay, a drag looks round, a tap
   brings the buttons back. DIRECTOR does the same and moves the view by itself to what is best worth watching: a raid or
   a master's fight, any fight, a scene under way, something on in the town, the Company, then people about the hall. A
   fight is never left before it is over, and one that begins is cut to at once. It only ever begins at his tap, a touch
   ends it where it stands, and it is off when the game opens. While a card waits for his answer the buttons are back
   (time stands still for it) and the director goes on once it is answered.
   Here: which place, which person, what the corner and the caption draw. Where the views are and how they are opened is
   main.js directTick's. View only: nothing here writes to the guild; what is picked is no part of any result. */
import { rimmed, bigWrap, big, BIG_LINE } from '../gfx/bigtext.js';
import { wrap } from '../gfx/font.js';
import { chip } from './header.js';

export const DIRECT = {hot: 70, calm: 9, stay: 45, tire: 2, rest: 90, shot: 15, talk: 26, far: 11, won: 5, zoom: 1.25, lean: [.75, 3], close: 2, side: 44, head: 70, refit: 3, low: .07, cap: 4.5, hint: 5, look: 250};
/* hot: a score that is action; calm: seconds a quiet place is held at least, even for action; stay: before another
   quiet place; tire: seconds a point is lost in a place past that; rest: seconds till a place just left is fresh again; shot, talk: seconds with one person, with people talking; far: tiles
   beyond which the view cuts instead of gliding; zoom: how close in the hall and
   towns; lean: in a dungeon, the farthest and the nearest it fits the fight in; close: it
   does not back off past this for somebody standing apart; side, head: px of the screen kept for words beside and over them; refit: the seconds between looks at how near; won: seconds with the party
   once a contract is done; cap, hint: seconds the caption, the way out stay; look: ms between
   looks at whether a card waits */

export const newDirect = () => ({t: 0, key: null, at: 0, left: {}, shot: null, shotAt: 0, seen: new Map(), cap: null, zoom0: {}});

/* the place to go to, or null to stay. L: [{k, s, ...}], what can be shown now */
export function pickPlace(D, L){
  if (!L.length) return null; const t = D.t, on = t - D.at, C = L.find(p => p.k === D.key);
  const worth = p => p.s - (p.s >= DIRECT.hot ? 0 : p === C ? Math.max(0, on - DIRECT.stay)/DIRECT.tire : D.left[p.k] != null ? 25*Math.max(0, 1 - (t - D.left[p.k])/DIRECT.rest) : 0);
  const B = L.slice().sort((a, b) => worth(b) - worth(a))[0];
  if (!C) return B; if (B === C) return null;
  if (C.s >= DIRECT.hot) return null;      // a fight or a scene is seen to its end
  if (B.s >= DIRECT.hot) return on >= DIRECT.calm ? B : null;
  return on >= DIRECT.stay ? B : null; }
export function goTo(D, p){ if (D.key != null) D.left[D.key] = D.t; D.key = p.k; D.at = D.t; D.shot = null; D.shotAt = 0; }

/* whom to look at in the hall or a town. P: [{id, r}], r how much there is to see in them (rate) */
export function rate(w, {talking = false, act = null, moving = false} = {}){
  if (!w || w.away || w.upstairs || w.onLoft || w.loftMove || act === 'sleep' || act === 'loft' || act === 'hurt') return 0;
  if (w.animal) return 1.5;
  return talking ? 10 : w.leave ? 7 : act && !['idle', 'stand', 'doorguard'].includes(act) && !moving ? 6 : moving ? 3 : 2; }
export function pickShot(D, P, rnd = Math.random){
  let b = null, br = 0; for (const p of P){ if (!(p.r > 0)) continue; const last = D.seen.get(p.id), r = p.r*(last == null ? 1 : Math.min(1, (D.t - last)/240))*(.6 + .8*rnd()); if (p.id !== D.shot && r > br){ b = p; br = r; } }
  if (b){ if (D.shot != null) D.seen.set(D.shot, D.t); D.shot = b.id; D.shotAt = D.t; D.seen.set(b.id, D.t); } return b; }
export const shotOver = (D, talking) => D.shot == null || D.t - D.shotAt > (talking ? DIRECT.talk : DIRECT.shot);

/* where a dungeon's view stands and how near it comes, {x, y, z} (w, h: the screen in the world's own px at a zoom of 1). In
   a fight the middle of those at it, not of the whole party: the foes met and the heroes at them; whoever stands further
   off too, as long as it need not back off past DIRECT.close for them; room at the sides for the words over them. No fight: the party's
   own view (x null), everybody in it */
export function fitFight(run, w, h = w*2){
  const X = u => (u.x - u.y)*16, Y = u => (u.x + u.y)*8, gap = (u, L) => Math.min(...L.map(v => Math.hypot(u.x - v.x, u.y - v.y)));
  const box = L => { const x0 = Math.min(...L.map(X)), x1 = Math.max(...L.map(X)), y0 = Math.min(...L.map(Y)), y1 = Math.max(...L.map(Y)); return {sx: (x0 + x1)/2, sy: (y0 + y1)/2, z: Math.min((w/2 - DIRECT.side)/((x1 - x0)/2 + 8), (h/2 - DIRECT.head)/((y1 - y0)/2 + 16))}; };
  const H = run.heroes.filter(u => u.alive && !u.downed), F = run.inFight && H.length ? run.foes.filter(f => f.alive && f.aware && gap(f, H) < 12) : [];
  if (!H.length) return {x: null, z: 1}; if (!F.length) return {x: null, z: Math.max(DIRECT.lean[0], Math.min(1, box(H).z))};
  let C = F.filter(f => gap(f, H) < 3); if (!C.length) C = [F.reduce((a, f) => gap(f, H) < gap(a, H) ? f : a)]; const N = H.filter(u => gap(u, C) < 3); C = C.concat(N.length ? N : [H.reduce((a, u) => gap(u, C) < gap(a, C) ? u : a)]);
  const B = box(C), out = u => Math.min((w/2 - DIRECT.side)/(Math.abs(X(u) - B.sx) + 8), (h/2 - DIRECT.head)/(Math.abs(Y(u) - B.sy) + 16));      /* (how far back it would stand to have u too) */
  let z = B.z; for (const u of H.concat(F)) if (!C.includes(u) && out(u) >= DIRECT.close) z = Math.min(z, out(u));
  z = Math.max(DIRECT.lean[0], Math.min(DIRECT.lean[1], z)); const sy = B.sy - DIRECT.low*h/z;      /* (their feet a little under the middle, so the figures and the words over them are what fills it) */
  return {x: (sy/8 + B.sx/16)/2, y: (sy/8 - B.sx/16)/2, z}; }

/* ------------------------------------------------------------------ what is drawn */
/* a context that draws nothing: the screen laid out unseen, so its cards say whether one of them waits for him */
const NOP = () => {}, GRAD = {addColorStop: NOP};
export const BLIND = {save: NOP, restore: NOP, translate: NOP, scale: NOP, rotate: NOP, transform: NOP, setTransform: NOP, resetTransform: NOP, clearRect: NOP, fillRect: NOP, strokeRect: NOP,
  beginPath: NOP, closePath: NOP, moveTo: NOP, lineTo: NOP, arc: NOP, arcTo: NOP, ellipse: NOP, rect: NOP, quadraticCurveTo: NOP, bezierCurveTo: NOP, clip: NOP, fill: NOP, stroke: NOP, drawImage: NOP, putImageData: NOP,
  fillText: NOP, strokeText: NOP, setLineDash: NOP, getTransform: () => ({a: 1, b: 0, c: 0, d: 1, e: 0, f: 0}), measureText: s => ({width: String(s).length*5}),
  createLinearGradient: () => GRAD, createRadialGradient: () => GRAD, createPattern: () => null, getImageData: (x, y, w, h) => ({width: w, height: h, data: new Uint8ClampedArray(w*h*4)})};

/* the two buttons, in the left corner over what stands at the foot (B: the screen's own boxes, hud.reserveOf); null when
   there is no room */
export function cornerButtons(h, g, W, H, B, direct){
  const x = 6, ht = 16; let y = H - (h.bottom || 0) - 8; for (const b of B) if (b.y > H*.4 && b.x < 120 && b.y < y) y = b.y;
  y -= ht + 6; for (const z of h.hits.filter(z => z.fn && !z.fig && z.x < 110 && z.h < 90).sort((a, b) => b.y - a.y)) if (z.y > H*.4 && z.y < y + ht + 4 && z.y + z.h > y - 4) y = z.y - ht - 4;      /* (a plate or a WATCH chip at the foot, tapped a little over its top: clear of those too, never of the map's own, which pass by) */
  if (y < H*.4) return null;
  const n0 = h.hits.length; let w = chip(h, g, x, y, 'HIDE', () => h.setClean(true), null, ht); h.hits[h.hits.length - 1].tip = 'cleanScreen';
  if (direct){ w += 8 + chip(h, g, x + w + 8, y, 'DIRECTOR', () => h.setDirect(true), null, ht); h.hits[h.hits.length - 1].tip = 'director'; }
  h.hits.unshift(...h.hits.splice(n0));      /* (over the map's figures and names, which move under them: the button takes the tap) */
  return {n: 'the watching buttons', x: 0, y: y - 4, w: x + w + 6, h: ht + 8}; }

/* over the clean screen: where this is and who, for a moment after each move; how to get the buttons back, once a launch */
export function cleanCaption(g, W, H, bottom, D, hint){
  let y = H - bottom - 16; if (hint > 0) rimmed(g, 'Tap for the buttons', W/2, y, '#cfc6e4', 'center');
  const C = D && D.cap; if (!C || D.t - C.t > DIRECT.cap) return; g.save(); g.globalAlpha *= Math.min(1, (D.t - C.t)*3, (DIRECT.cap - (D.t - C.t))*2);
  const L = C.sub ? wrap(C.sub, W - 40) : [], N = bigWrap(C.text, W - 24); y -= 14 + L.length*10 + N.length*BIG_LINE;
  N.forEach((l, i) => big(g, l, 12, y + i*BIG_LINE, '#f0d9a0')); L.forEach((l, i) => rimmed(g, l, 12, y + N.length*BIG_LINE + 2 + i*10, '#e8e0cc')); g.restore(); }

export const DIRECT_TIPS = {
  cleanScreen: {title: 'HIDE', what: 'Takes every button and card off the screen. Names, talk and damage numbers stay.', forWhat: 'To watch, or to take a picture, with nothing in the way.', how: 'Drag and pinch as usual. A tap brings the buttons back, and so does a card that needs your answer.', page: 'watching'},
  director: {title: 'DIRECTOR', what: 'Hides the buttons, and the view moves by itself to what is best worth watching: a raid, a fight, a scene, something on in town, the Company, or somebody about the hall.', forWhat: 'To sit back and watch. It changes nothing in the game.', how: 'Tap the screen and it stops where it is. It stays with a fight until it is over. Paused, it waits.', page: 'watching'}};
