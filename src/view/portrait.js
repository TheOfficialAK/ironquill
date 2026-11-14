/* Portraits (iq-m5-111, the quest rework; iq-m5-185, places as scenes, with portraits): a person's bust, head and
   shoulders, drawn by the portrait rig (view/bustrig.js) from their real look: a hero's from view/herolook.js lookOf and
   their calling and helm, one of the townsfolk's from their name and their trade's look (view/folklook.js), a rival's
   with their guild's colour on the tabard. They blink, breathe and, while speaking, move their lips; their face takes an
   expression (a keeper's by how the town and they feel about the Company, a hero's by mood). Framed on a little lit
   wall. Each frame is painted once into a small canvas and kept (a few hundred at most). View only. */
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { paintBust, specOf, specKey, frameAt, BUST_W, BUST_H } from './bustrig.js';
import { folkLook } from './folklook.js';
import { lookOf, coverOf } from './herolook.js';
import { sexOf } from '../sim/life.js';

const CACHE = new Map(), CAP = 400;
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
function canvasOf(spec, fr){ const key = specKey(spec) + '|' + fr.expr + fr.blink + fr.breath + fr.open + fr.dir; let c = CACHE.get(key);
  if (c){ CACHE.delete(key); CACHE.set(key, c); return c; }
  const B = paintBust(spec, fr); c = mk(BUST_W, BUST_H); const q = c.getContext('2d'), im = q.createImageData(BUST_W, BUST_H); im.data.set(B.d); q.putImageData(im, 0, 0);
  CACHE.set(key, c); if (CACHE.size > CAP) CACHE.delete(CACHE.keys().next().value); return c; }

/* ------------------------------------------------------------------ specs */
const FEM_HAIR = ['long', 'tied', 'bun', 'braids', 'wavy', 'curly'];
/* one of the townsfolk (sim/life.js people): their trade's garb, their sex as their name says, age and childhood by look */
export function folkSpec(p){ const n = folkLook(p), L = Object.assign({}, lookOf(p.name || p.id)), sex = sexOf(p.name), child = /^tf_child/.test(n), old = n === 'tf_elder' || /hermit|elder|old/i.test(p.role || '');
  if (sex === 'f' || /tf_(woman|wench|nun|noble_f|fishwife|courtesan)/.test(n)){ if (!/^f/.test(L.face)) L.face = old ? 'fo' : 'f'; L.beard = null; if (!FEM_HAIR.includes(L.hair)) L.hair = FEM_HAIR[(p.id || '').length % FEM_HAIR.length]; }
  else if (sex === 'm' && /^f/.test(L.face)) L.face = old ? 'mo' : 'm';
  if (old){ L.face = /^f/.test(L.face) ? 'fo' : 'mo'; L.col = (p.id || '').length % 2 ? 'grey' : 'white'; }
  if (child){ L.face = 'y'; L.beard = null; L.col = L.col === 'grey' || L.col === 'white' ? 'brown' : L.col; }
  return specOf(L, n, {child}); }
/* a hero: their look, their calling's garb, a helm by how much of the head it covers */
export function heroSpec(h, layers){ const L = lookOf(h.name || h.cls, h.cls), hl = (layers || []).find(l => /^hh_/.test(l)), cov = hl ? coverOf(hl) : 'none';
  const helm = cov === 'full' ? 'full' : cov === 'coif' ? 'coif' : cov === 'cap' ? 'cap' : null;
  return specOf(L, h.cls, {helm, hat: helm ? null : undefined, mark: h.cls === 'mage' && (h.lv || 0) >= 40 ? 'circlet' : null}); }
/* a rival guild's member: their look and the guild's colour on a tabard over mail */
export function rivalSpec(name, colour){ return specOf(lookOf(name), 'rival', {garb: {col: colour || '#6a6a6a'}}); }

/* ------------------------------------------------------------------ drawing */
/* the little wall behind a bust: lit from the upper left, a shade down its right, the floor of the frame darker */
function backdrop(g, x, y, W, H, tint){ g.fillStyle = '#0c0a12'; g.fillRect(x - 1, y - 1, W + 2, H + 2);
  g.fillStyle = tint || '#2e2a3c'; g.fillRect(x, y, W, H); g.fillStyle = 'rgba(255,240,210,.07)'; g.fillRect(x, y, Math.round(W*.55), Math.round(H*.6));
  g.fillStyle = 'rgba(8,6,14,.28)'; g.fillRect(x + Math.round(W*.72), y, W - Math.round(W*.72), H); g.fillStyle = 'rgba(8,6,14,.22)'; g.fillRect(x, y + H - Math.round(H*.16), W, Math.round(H*.16)); }
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
/* a bust at (x, y), z times its size; o: {expr, talk, dir, frame (false: no wall), tint, t}. Returns its width. */
export function bust(g, spec, who, x, y, z, o = {}){ z = z || 1; if (o.t == null) liveDraw(); const W = BUST_W*z, H = BUST_H*z, fr = frameAt(who || specKey(spec), o.t != null ? o.t : now(), o);
  if (o.frame !== false) backdrop(g, x, y, W, H, o.tint);
  const c = canvasOf(spec, fr); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, W, H); g.restore();
  if (o.frame !== false){ g.strokeStyle = o.ring || '#6a5a3a'; g.lineWidth = 1; g.strokeRect(x - .5, y - .5, W + 1, H + 1); } return W; }
/* one of the townsfolk's portraits (the old call: s 2 is the usual card size, a bust at 1x) */
export function portrait(g, p, x, y, s, look, o = {}){ const z = Math.max(1, Math.round((s || 2)/2)); if (!p) return BUST_W*z; return bust(g, folkSpec(p), p.id || p.name, x, y, z, o); }
/* a hero's portrait (layers: view/gearart.js heroLayers, for the helm) */
export function heroPortrait(g, h, layers, x, y, z, o = {}){ return bust(g, heroSpec(h, layers), h.name, x, y, z, o); }
export const PORTRAIT_W = BUST_W, PORTRAIT_H = BUST_H;
