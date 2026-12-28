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

export const DIRECT = {hot: 70, calm: 9, stay: 45, tire: 2, rest: 90, shot: 15, talk: 26, far: 11, won: 5, zoom: 1.25, lean: [.75, 1.5], refit: 3, cap: 4.5, hint: 5, look: 250};
/* hot: a score that is action; calm: seconds a quiet place is held at least, even for action; stay: before another
   quiet place; tire: seconds a point is lost in a place past that; rest: seconds till a place just left is fresh again; shot, talk: seconds with one person, with people talking; far: tiles
   beyond which the view cuts instead of gliding; zoom: how close in the hall and
   towns; lean: in a dungeon, the farthest and the nearest it fits everybody in, and refit the seconds between looks at that; won: seconds with the party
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

/* how near a dungeon's view may come with everybody in it still on the screen (w: the screen's width in the world's own px
   at a zoom of 1); the view stands on the middle of the party (view/world.js) */
export function fitFight(run, w){
  const P = run.heroes.filter(h => h.alive && !h.downed), n = P.length; if (!n) return 1; let cx = 0, cy = 0; for (const h of P){ cx += h.x/n; cy += h.y/n; }
  const near = u => Math.hypot(u.x - cx, u.y - cy) < 14, U = run.heroes.filter(h => h.alive && near(h)).concat(run.inFight ? run.foes.filter(f => f.alive && f.awake && near(f)) : []);
  const e = Math.max(...U.map(u => Math.max(Math.abs((u.x - u.y) - (cx - cy))*16, Math.abs((u.x + u.y) - (cx + cy))*8*.6)));
  return Math.max(DIRECT.lean[0], Math.min(run.inFight ? DIRECT.lean[1] : 1, w/2/(e + 28))); }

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
  y -= ht + 6; if (y < H*.4) return null;
  let w = chip(h, g, x, y, 'HIDE', () => h.setClean(true), null, ht); h.hits[h.hits.length - 1].tip = 'cleanScreen';
  if (direct){ w += 8 + chip(h, g, x + w + 8, y, 'DIRECTOR', () => h.setDirect(true), null, ht); h.hits[h.hits.length - 1].tip = 'director'; }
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
