/* Portraits (iq-m5-111, the quest rework; iq-m5-185, places as scenes, with portraits): a person's bust, head and
   shoulders, drawn by the portrait rig (view/bustrig.js) from their real look: a hero's from view/herolook.js lookOf and
   their calling and helm, one of the townsfolk's from their name and their trade's look (view/folklook.js), a rival's
   with their guild's colour on the tabard. They blink, breathe and, while speaking, move their lips; their face takes an
   expression (a keeper's by how the town and they feel about the Company, a hero's by mood). Framed on a little lit
   wall. Each frame is painted once into a small canvas and kept (a few hundred at most). View only. */
import { bandOf, setBody } from './gearart.js';
import { DRESS } from './setmodel.js';
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { paintBust, specOf, specKey, frameAt, BUST_W, BUST_H } from './bustrig.js';      /* (the rig paints at 64 x 72, iq-m5-334h) */
import { folkLook, northLook, folkOf, landOf } from './folklook.js';
import { placeById } from '../sim/world.js';
import { lookOf, coverOf } from './herolook.js';
import { typeOf, POOL } from '../sim/armourtype.js';      // the gear read for the portrait (iq-m5-333)
import { baseOf } from '../sim/bases.js';
import { setsWorn } from '../sim/items.js';
import { SETS } from '../sim/setdata.js';
import { heroSub, SUBS_OF } from '../sim/subclasses.js';

const CACHE = new Map(), CAP = 400;
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* a bust's frame as a canvas: at the rig's own size (64 x 72), or for the small places (a list's row, a counter, a face
   among several) at half, each pixel the average of four (iq-m5-334h), so a small face keeps its features */
function canvasOf(spec, fr, half){ const key = specKey(spec) + '|' + fr.expr + fr.blink + fr.breath + fr.open + fr.dir + (half ? 'h' : ''); let c = CACHE.get(key);
  if (c){ CACHE.delete(key); CACHE.set(key, c); return c; }
  const B = paintBust(spec, fr); let d = B.d, w = BUST_W, h = BUST_H;
  if (half){ w = BUST_W >> 1; h = BUST_H >> 1; const o = new Uint8ClampedArray(w*h*4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let r = 0, gg = 0, b = 0, a = 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]){ const i = ((y*2 + dy)*BUST_W + x*2 + dx)*4, al = d[i + 3]; r += d[i]*al; gg += d[i + 1]*al; b += d[i + 2]*al; a += al; }
      const j = (y*w + x)*4; if (a >= 255*2){ o[j] = r/a; o[j + 1] = gg/a; o[j + 2] = b/a; o[j + 3] = 255; } }
    d = o; }
  c = mk(w, h); const q = c.getContext('2d'), im = q.createImageData(w, h); im.data.set(d); q.putImageData(im, 0, 0);
  CACHE.set(key, c); if (CACHE.size > CAP) CACHE.delete(CACHE.keys().next().value); return c; }
/* the size a portrait takes in the interface at z 1 (the old bust's): z 2 shows the rig's every pixel */
export const PORTRAIT_W = 32, PORTRAIT_H = 36;

/* ------------------------------------------------------------------ specs */
/* one of the townsfolk (sim/life.js people): the head, the cloth and the headgear they are drawn with in the street
   (view/folklook.js folkOf), in their trade's garb */
const BUST_HAT = {straw: 'straw', reed: 'straw', felt: 'hat', cap: 'cap', beret: 'cap', knit: 'cap', stocking: 'cap', chef: 'cap', kettle: 'helm', coif: 'kerchief', kerchief: 'kerchief', scarf: 'kerchief', wimple: 'wimple', hood: 'hood', furhood: 'hood', fur: 'pelt', oil: 'hat', feather: 'feather', candle: 'cap'}, BUST_HAIR = {thin: 'bald', shag: 'curly', plait: 'tied'};
export function folkSpec(p){ const id = String(p.id || p.name), P = placeById(id.split(':')[0]), n = P && P.north ? northLook(p, folkLook(p)) : folkLook(p), S = folkOf({id, name: p.name, role: p.role, base: n, land: landOf(P), cold: 0, n: null, work: true}), b = n.replace('tf_n_', 'tf_');
  return specOf({tone: S.tone, face: S.face, hair: BUST_HAIR[S.hair] || S.hair, col: S.col, beard: S.beard}, b, {child: S.age <= 1, garb: {col: S.c}, hat: S.hat && BUST_HAT[S.hat[0]] || null, hatCol: S.hat && /^#/.test(S.hat[1] || '') ? S.hat[1] : null}); }
/* a hero: their look, their calling's garb, and since iq-m5-333 (the user: portraits drawn from the worn gear) what they
   wear: the helm by its type (else by how much of the head the drawn helm covers), the chest piece's type for the cut
   of the shoulders and its rarity for the trim, pauldrons on plate from rare up, the cape they wear, the weapon in hand
   showing over the far shoulder, a legendary or ancestral glow, a set's colour at the collar and the path's brooch */
const HELM_OF = {coif: {helm: 'coif'}, kettle: {helm: 'open', brim: 1}, nasal: {helm: 'open'}, sallet: {helm: 'full'}, great: {helm: 'full'},
  hood: {hat: 'hood'}, cap: {hat: 'cap'}, pelt: {hat: 'pelt'}, cowl: {hat: 'hood'}, circlet: {mark: 'circlet'}, hat: {hat: 'hat'}};
const GARB_OF = {plate: 'plate', mail: 'mail', scale: 'scale', brig: 'brig', leather: 'leather', studded: 'studded', padded: 'gambeson', gambeson: 'gambeson', hide: 'fur', robes: 'robe', vest: 'coat', mantled: 'robe'};
/* the calling's cloth by the chest piece's rarity, and a full helm's plume at the top band: the figure's own (tools/art/heavy405.py CLOTH, PLUME) */
const ARM_CLOTH = {knight: {unc: '#705c44', rar: '#385296', epi: '#683c8e', exa: '#96304e', leg: '#9c282c', anc: '#2c2430'}, paladin: {unc: '#ded2b0', rar: '#4064b0', epi: '#704296', exa: '#96304e', leg: '#3052a8', anc: '#961e24'}};
const PLUME = {unc: '#c43430', rar: '#466ed2', epi: '#8c50c8', exa: '#e0607e', leg: '#d62c30', anc: '#aa1e24'};
const SET_GARB = {plate: 'plate', brigandine: 'brig', lamellar: 'scale', jerkin: 'gambeson', coat: 'coat', robe: 'robe'};
/* a set's helm by its form on the stand (view/setmodel.js DRESS), as the portrait's own headgear */
const SET_HELM = {great: {helm: 'full'}, visor: {helm: 'full'}, nasal: {helm: 'open'}, kettle: {helm: 'open', brim: 1}, hood: {hat: 'hood'}, cowl: {hat: 'hood'}, cap: {hat: 'cap'}, skullcap: {hat: 'cap'}, straw: {hat: 'straw'}, wide: {hat: 'hat'}, witch: {hat: 'hat'}, souwester: {hat: 'hat'}, wolf: {hat: 'pelt'}, crown: {mark: 'circlet'}, circlet: {mark: 'circlet'}, mask: {}};
const setForm = it => DRESS[it.set.id].p[SETS[it.set.id].pieces.findIndex(q => q[0] === it.slot)].split(' ')[0];
const CAPE_DARK = ['#6a2a2a', '#2a3a6a', '#3e5a32', '#5a2a1e', '#4a2a5a', '#2a4a4a', '#6a4a1e', '#3a3448', '#5a1e3a'];
const RANK = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6};
const PATH_PIN = ['#e8b04a', '#6aa8f0', '#d0503a', '#7fd06a', '#b88aff', '#e896c8', '#9ae8ff', '#f2e6c0', '#c8483a'];
export function gearLook(h){ const G = (h && h.gear) || {}, o = {}, rk = it => it ? RANK[it.rar] || 0 : -1;
  if (G.helm){ const own = G.helm.set && DRESS[G.helm.set.id] ? setForm(G.helm) : null, t = own ? own === 'great' || own === 'nasal' || own === 'kettle' ? own : 'sallet' : typeOf(G.helm), M = own ? SET_HELM[own] : HELM_OF[t]; if (M) Object.assign(o, M); if (own) o.metal = SETS[G.helm.set.id].col; o.hk = t; o.hr = G.helm.rar || 'com';
    if (M && M.helm === 'full' && bandOf(G.helm) >= 3) o.plume = h.cls === 'paladin' && o.hr === 'leg' ? '#3868d6' : PLUME[o.hr] || PLUME.unc; }
  if (G.chest){ const t = typeOf(G.chest); if (GARB_OF[t]) o.garb = GARB_OF[t]; o.rar = G.chest.rar || 'com'; o.col = (ARM_CLOTH[h.cls] || {})[o.rar === 'com' ? 'unc' : o.rar]; if (POOL.plate.includes(t) && rk(G.chest) >= 2) o.paul = 1;
    if (setBody(G.chest)){ const f = setForm(G.chest); o.garb = SET_GARB[f]; o.col = o.metal = SETS[G.chest.set.id].col; o.paul = f === 'plate' || f === 'brigandine' || f === 'lamellar' ? 1 : 0; } }      /* a set's chest in its own cut and colour, as on its stand (24 Dec) */
  const w = G.weapon && baseOf(G.weapon); if (G.weapon) { o.wpn = (w && w.kind) || G.weapon.kind || 'sword'; o.wrar = G.weapon.rar || 'com'; }
  const top = Math.max(rk(G.weapon), rk(G.chest), rk(G.helm)); if (top >= 5) o.glow = top >= 6 ? 'anc' : 'leg';
  const st = twoSet(h); if (st && SETS[st]) o.setc = SETS[st].col;
  const sb = heroSub(h); if (sb){ const L = SUBS_OF[h.cls] || []; o.pin = PATH_PIN[(Object.keys(SUBS_OF).indexOf(h.cls)*2 + L.indexOf(sb) + 9) % PATH_PIN.length]; }
  return o; }
const twoSet = h => { const W = setsWorn(h.gear || {}); return Object.keys(W).find(id => SETS[id] && W[id].length >= 2) || null; };
export function heroSpec(h, layers){ const L = lookOf(h.name || h.cls, h.cls), hl = (layers || []).find(l => /^hh_/.test(l)), cov = hl ? coverOf(hl) : 'none', gl = gearLook(h);
  const helm0 = cov === 'full' ? 'full' : cov === 'coif' ? 'coif' : cov === 'cap' ? 'cap' : null, helm = gl.helm || (gl.hat || gl.mark ? null : helm0);
  const cape = (layers || []).find(l => /^hc_/.test(l));
  return specOf(L, h.cls, {helm, hat: gl.hat || (helm ? null : undefined), mark: gl.mark || (h.cls === 'mage' && (h.lv || 0) >= 40 ? 'circlet' : null), garb: gl.garb ? Object.assign({garb: gl.garb}, gl.col ? {col: gl.col, trim: null} : {}) : undefined,
    gear: {hk: gl.hk || null, hr: gl.hr || null, plume: gl.plume || null, brim: gl.brim || 0, rar: gl.rar || null, metal: gl.metal || null, paul: gl.paul || 0, wpn: gl.wpn || null, wrar: gl.wrar || null, glow: gl.glow || null, setc: gl.setc || null, pin: gl.pin || null, cape: cape ? capeCol(h, cape) : null}}); }
const capeCol = (h, name) => { const sb = heroSub(h); return sb ? CAPE_DARK[(Object.keys(SUBS_OF).indexOf(h.cls)*2 + (SUBS_OF[h.cls] || []).indexOf(sb)) % CAPE_DARK.length] : ({paladin: '#8a2a2a', knight: '#2a3a6a', ranger: '#3e5a32', berserker: '#5a2a1e', mage: '#2a3a7a', cleric: '#c8c0a8', rogue: '#2a2834', warlock: '#3a1e48', bard: '#7a2a3a'})[h.cls] || '#5a3a3a'; };
/* a rival guild's member: their look and the guild's colour on a tabard over mail */
export function rivalSpec(name, colour){ return specOf(lookOf(name), 'rival', {garb: {col: colour || '#6a6a6a'}}); }

/* ------------------------------------------------------------------ drawing */
/* the little wall behind a bust: lit from the upper left, a shade down its right, the floor of the frame darker */
function backdrop(g, x, y, W, H, tint){ g.fillStyle = '#0c0a12'; g.fillRect(x - 1, y - 1, W + 2, H + 2);
  g.fillStyle = tint || '#2e2a3c'; g.fillRect(x, y, W, H); g.fillStyle = 'rgba(255,240,210,.07)'; g.fillRect(x, y, Math.round(W*.55), Math.round(H*.6));
  g.fillStyle = 'rgba(8,6,14,.28)'; g.fillRect(x + Math.round(W*.72), y, W - Math.round(W*.72), H); g.fillStyle = 'rgba(8,6,14,.22)'; g.fillRect(x, y + H - Math.round(H*.16), W, Math.round(H*.16)); }
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
/* a bust at (x, y), z times its size; o: {expr, talk, dir, frame (false: no wall), tint, t}. Returns its width. */
export function bust(g, spec, who, x, y, z, o = {}){ z = z || 1; if (o.t == null) liveDraw(); const W = PORTRAIT_W*z, H = PORTRAIT_H*z, fr = frameAt(who || specKey(spec), o.t != null ? o.t : now(), o);
  if (o.frame !== false) backdrop(g, x, y, W, H, o.tint);
  const c = canvasOf(spec, fr, z < 2); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, W, H); g.restore();
  if (o.frame !== false){ g.strokeStyle = o.ring || '#6a5a3a'; g.lineWidth = 1; g.strokeRect(x - .5, y - .5, W + 1, H + 1); } return W; }
/* one of the townsfolk's portraits (the old call: s 2 is the usual card size, a bust at 1x; s 4 the rig's full size) */
export function portrait(g, p, x, y, s, look, o = {}){ const z = Math.max(1, Math.round((s || 2)/2)); if (!p) return PORTRAIT_W*z; return bust(g, folkSpec(p), p.id || p.name, x, y, z, o); }
/* a hero's portrait (layers: view/gearart.js heroLayers, for the helm) */
export function heroPortrait(g, h, layers, x, y, z, o = {}){ return bust(g, heroSpec(h, layers), h.name, x, y, z, o); }
