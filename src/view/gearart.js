/* What gear looks like (the user's feedback, 30 Oct, point 12): the layers a hero is drawn from, the item icons, and the
   glow of the finest weapons. The art is in the atlas (tools/art/gear5.py):
   - a weapon or off-hand's shape comes from its base (Longsword, Broadsword, Arming Sword, War Axe, Bearded Axe, Longbow,
     Hunting Bow, Recurve, Staff, Rod, Crook, Mace, Flail, Shield, Buckler, Kite Shield, Tome, Grimoire, Quiver), read from
     its name, and grows with its power (three bands: under 180, under 480, and the finest);
   - its material comes from its rarity: rusted iron, plain iron, blued steel with silver, bright steel with gold trim, a
     gem and violet runes; a legendary named unique is its own design (Emberwake, Kingsbane, Whisperthorn...), any other
     legendary its base in gilded metal with ember runes and gem, an ancestral its base blackened with red gold and
     crimson runes (iq-m5-199, tools/art/gear182.py);
   - armour grows by the chest piece's band (pauldrons, mantles, collars, a stole, a cape), the finest helms by the helm's;
   - armour by how each piece is made (iq-m5-242, sim/armourtype.js): mail, scale, a brigandine or plate; leather, studs,
     quilting or hide; robes, vestments or a mantle; a coif, a sallet, a hood, a circlet; gloves and boots by their own type;
     the named legendary armour (the Mantle of Ash, the Crown of Ruin, the Gauntlets, the Treads) its own design;
   - gloves and boots by their own rarity and band (iq-m5-063): leather, iron, then plate with flared cuffs for the knight;
     wraps, laced bracers, then studded ones and riding boots for the ranger; cloth, silk, then gem-set gloves and gilded
     toe caps for the mage and the cleric. These layers are cropped and anchored, so draw them by their anchors.
   Reads items, never changes them: cosmetic only. */
import { formOf, FORMS } from '../sim/pathforms.js';      // the path's higher form's look (iq-m5-319)
import { META, atlas, figTint, pageImg } from '../gfx/draw.js';
import { SET_GEM } from '../gfx/atlas-meta.js';
import { weaponGlow } from '../gfx/depth.js';
import { useArt } from './skillfx.js';
import { lookOf, personLayers } from './herolook.js';
import { fitKinds, FIT_BY_K } from '../sim/fitting.js';
import { typeOf } from '../sim/armourtype.js';
import { PRIZES } from '../sim/beastdata.js';
import { looked, NAMELOOK } from './namelook.js';
import { wholeSetOf } from './setfx.js';      // a whole set's own marks (iq-m5-305)      // the name is the look (iq-m5-304)      // a great beast's prize: its own icon and its colour about it (iq-m5-277)

export const bandOf = it => !it ? 1 : it.power < 180 ? 1 : it.power < 480 ? 2 : 3;
const VAR = {sword: [['Falchion', 'falchion'], ['Sabre', 'sabre'], ['Estoc', 'estoc'], ['Broadsword', 'broad'], ['Arming', 'arming'], ['Longsword', 'long']], axe: [['Ice Axe', 'iceaxe'], ['Dane', 'dane'], ['Bearded', 'beard'], ['War Axe', 'war']],      /* (the south's new bases first, iq-m5-353) */
  bow: [['Horn Bow', 'horn'], ['Short', 'short'], ['Hunting', 'hunt'], ['Recurve', 'recurve'], ['Longbow', 'long']], staff: [['Rune-Staff', 'rune'], ['Wand', 'wand'], ['Rod', 'rod'], ['Crook', 'crook'], ['Staff', 'staff']],
  mace: [['Whalebone', 'whalebone'], ['Sledge', 'sledge'], ['War Pick', 'pick'], ['War Hammer', 'hammer'], ['Morning Star', 'star'], ['Flail', 'flail'], ['Mace', 'mace']], shield: [['Round', 'round'], ['Tower', 'tower'], ['Targe', 'targe'], ['Buckler', 'buckler'], ['Kite', 'kite'], ['Shield', 'heater']], tome: [['Scroll', 'scroll'], ['Grimoire', 'grim'], ['Tome', 'tome']],
  quiver: [['Hip', 'hip'], ['Quiver', 'quiver']], hatchet: [['Harpoon', 'harpoon'], ['Throwing', 'throw'], ['Hand', 'hand']], dagger: [['Seax', 'seax'], ['Stiletto', 'stiletto'], ['Cleaver', 'cleaver'], ['Long', 'long'], ['Curved', 'curved'], ['Dirk', 'dirk']], lute: [['Frame Drum', 'drum'], ['Fiddle', 'fiddle'], ['Harp', 'harp'], ['Lute', 'lute']], ring: [['Band', 'band'], ['Signet', 'signet'], ['Ring', 'ring']], amulet: [['Pendant', 'pendant'], ['Talisman', 'talisman'], ['Amulet', 'amulet']],
  trinket: [['Charm', 'charm'], ['Relic', 'relic'], ['Die', 'die'], ['Coin', 'coin'], ['Token', 'token']]};
/* a named epic's, masterwork's or rival guild's arms' own art key (tools/art/armoury353.py), or null */
const nKey = it => it ? (it.named || it.mw || (it.arms ? 'arms_' + it.kind : null)) : null;
const NEW_VAR = new Set(['falchion', 'sabre', 'estoc', 'dane', 'short', 'wand', 'pick', 'hammer', 'star', 'round', 'tower', 'targe', 'scroll', 'hip', 'stiletto', 'cleaver', 'fiddle', 'seax', 'iceaxe', 'whalebone', 'sledge', 'horn', 'harpoon', 'rune', 'drum']);      /* (the north's, G19) */
const hashOf = s => { let h = 7; for (const c of String(s)) h = (h*31 + c.charCodeAt(0)) >>> 0; return h; };
/* the base an item was made from, by its name (a unique's name says nothing of it: the first base of its kind) */
export function variantOf(it){
  const V = VAR[it.kind]; if (!V) return null; const nm = it.base ? it.base + ' ' + (it.bn || it.name || '') : (it.bn || it.name || '');      /* (its own base first: a named piece's name says nothing of it, iq-m5-353) */      /* (a legendary's own name is not its base: its old one, iq-m5-304) */
  for (const [w, v] of V) if (nm.includes(w)) return v;
  const V0 = V.filter(q => !NEW_VAR.has(q[1])); return V0[hashOf(nm + it.kind) % V0.length][1];      /* (the new bases never by the hash: old looks kept, iq-m5-353) */
}
const mat = it => it ? it.rar === 'exa' ? 'epi' : it.rar || 'unc' : 'unc';      // (a legendary or ancestral piece of a plain base has its own look, iq-m5-199: tools/art/gear182.py; the epic one is the fallback)
const plain = it => it ? (it.rar === 'com' ? 'unc' : it.rar === 'exa' ? 'epi' : it.rar) : 'unc';           // commons wear the plain look (body and helm)
const DEF = {knight: ['sword', 'long'], ranger: ['bow', 'hunt'], mage: ['staff', 'staff'], cleric: ['staff', 'staff'], paladin: ['mace', 'mace'], berserker: ['axe', 'war'], rogue: ['dagger', 'dirk'], warlock: ['staff', 'staff'], bard: ['sword', 'arming']};
/* a calling that holds a kind of gear exactly as another does (the same pose and fist): the paladin's swords, axes and
   shields are the knight's own layers (tools/art/classes66.py draws only what differs) */
const HAND_AS = {paladin: {sword: 'knight', axe: 'knight', shield: 'knight', u: 'knight'}, warlock: {staff: 'mage', tome: 'mage', u: 'mage'}};
/* the layer for a weapon ('hw') or off-hand ('ho') in a class's hands, or null */
function held(p, cls0, it){
  { const nk = nKey(it); if (nk){ const c1 = HAND_AS[cls0] && HAND_AS[cls0][it.kind] || cls0; for (const c of [cls0, c1]) if (META[`${p}_${c}_n_${nk}`]) return `${p}_${c}_n_${nk}`; } }      // a named epic's, masterwork's or a guild's arms' own design (iq-m5-353)
  const A = HAND_AS[cls0] || {}, cls = (it.unique ? (META[`${p}_${cls0}_u_${it.unique}_${it.rar}`] ? cls0 : A.u) : A[it.kind]) || cls0;
  if (it.unique && META[`${p}_${cls}_u_${it.unique}_${it.rar}`]) return `${p}_${cls}_u_${it.unique}_${it.rar}`;
  const v = variantOf(it), b = it.unique || cls0 === 'berserker' ? 3 : bandOf(it), n = `${p}_${cls}_${it.kind}_${v}_${mat(it)}_${b}`;      /* (a berserker's weapon one size whatever its band, the user, 29 Nov) */
  if (META[n]) return n;
  if (it.rar === 'leg' || it.rar === 'anc'){ const e = `${p}_${cls}_${it.kind}_${v}_epi_${b}`; if (META[e]) return e; }
  const old = `${p}_${cls}_${it.kind}_${plain(it)}`; return META[old] ? old : null;           // the older layers (tools/art/heroes4.py)
}
/* every layer of a hero, in drawing order (iq-m5-082): a path's cape behind, the person (skin and face), what the calling
   wears by the chest's rarity, boots, gloves, armour by tier, a beard, the hair (cut by the headgear), the helm (only
   when one is worn), a path's crest, the off-hand, the weapon. The array carries the hero's build (view/rig.js) */
/* a set's armour is its own on whoever wears it, one piece or the whole suit, as on the set's showpiece stand (the user, 24 Dec: "Yes, show
   set chests", "Yes, draw them"; every other piece keeps the calling's armour by type, his 29 Nov): hh_, hb_, hgl_ and hbt_set_<id>, the
   chest drawn whole, its shoulders with it (tools/art/setsuits430.py). CAPED: the sets whose chest has a cape of its own, which hangs in
   place of the path's */
const setPiece = (it, p) => it && it.set && META[p + '_set_' + it.set.id] ? p + '_set_' + it.set.id : null;
export const setBody = it => setPiece(it, 'hb'), setWorn = it => it && setPiece(it, {helm: 'hh', chest: 'hb', gloves: 'hgl', boots: 'hbt'}[it.slot]);
export const CAPED = new Set(['oath', 'greymother', 'longwatch', 'starwell', 'deepship']);
/* Ascension's looks by its rank (R9): 1 a rim of light from Ascension I (the rig draws it), 2 the path's mantle from VII,
   3 the calling's crown of light from X; a run's hero carries its rank as ascR, the guild's as h.asc */
export const ascTier = h => { const r = h.ascR != null ? h.ascR : (h.asc && h.asc.rank) || 0; return r >= 10 ? 3 : r >= 7 ? 2 : r >= 1 ? 1 : 0; };
const ASC_COL = {knight: '#e8b04a', ranger: '#7fd06a', mage: '#6aa8f0', cleric: '#f0f0ff', paladin: '#f6cc58', berserker: '#e8603a', rogue: '#c0c0d0', warlock: '#8ad060', bard: '#e896c8'};
export function gearLayers(h){
  const g = h.gear || {}, key = ['chest', 'helm', 'weapon', 'offhand', 'gloves', 'boots'].map(k => g[k] ? g[k].name + g[k].rar + bandOf(g[k]) + (g[k].fit ? '^' + g[k].fit.k : '') + (typeOf(g[k]) || '') + '~' + (g[k].temper || 0) + (g[k].sockets || []).map(q => q ? q.k : '').join('') : '-').join('|') + '|' + (wholeSetOf(h) || '') + '|a' + ascTier(h) + (NAMELOOK.worn.has(h.name) ? 's' : '') + (NAMELOOK.device && NAMELOOK.company.has(h.name) ? 'd' : '') + h.cls + (h.sub || '') + (formOf(h) ? '^f' : '') + (h.houseCloak || '') + (h.name || '');
  if (h._lk === key) return h._layers;
  const look = lookOf(h.name || h.cls, h.cls), helmL = setPiece(g.helm, 'hh') || headOf(h.cls, g.helm);
  const P = personLayers(look, helmL && META[helmL] ? helmL : null), L = [];
  if (h.houseCloak && META[h.houseCloak]) L.push(h.houseCloak); else if (h.sub && META['hc_' + h.sub] && !(setBody(g.chest) && CAPED.has(g.chest.set.id))) L.push('hc_' + h.sub);      // (another guild's house cloak, iq-m5-276)
  const ct = typeOf(g.chest), own = setBody(g.chest), body = own || bodyOf(h.cls, g.chest, ct);
  const boots = g.boots ? setPiece(g.boots, 'hbt') || feetOf('hbt', h.cls, g.boots, 'treads') : null, robed = own && g.chest.kind === 'cloth';      // boots and gloves (iq-m5-063), by their own type (iq-m5-242); a set's robe hangs over them
  L.push(P.skin); if (boots && robed) L.push(boots); L.push(body); if (boots && !robed) L.push(boots);
  if (g.gloves) L.push(setPiece(g.gloves, 'hgl') || feetOf('hgl', h.cls, g.gloves, 'gauntlets'));
  const cb = g.chest ? bandOf(g.chest) : 1;
  if (cb >= 2 && !own){ const a = 'ha_' + h.cls + '_' + plain(g.chest) + '_' + cb; L.push(body !== 'hb_' + h.cls + '_' + plain(g.chest) && META[a + '_p'] ? a + '_p' : a); }      // (a typed body keeps its chest seen: the band's pieces without their chest cover)
  const whole = wholeSetOf(h); if (whole && META['sw_' + whole]) L.push('sw_' + whole);
  const fk = formOf(h) ? 'pf_' + FORMS[formOf(h)][0].toLowerCase() : null; if (fk && META[fk]) L.push(fk);      // the path's higher form over the armour: a mantle, a mask, a sash (tools/art/forms319.py, iq-m5-319)      // the whole set's mark over the armour: a tabard, a shawl, a ruff, a cloak (tools/art/sets305.py, iq-m5-305)
  if (look.brute && !own) for (const n of ['hpelt_brute_harness', 'hpelt_brute']) if (META[n]) L.push(n);
  const at = ascTier(h); if (at >= 2 && h.sub && META['asc_mantle_' + h.sub]) L.push('asc_mantle_' + h.sub);      // Ascension VII: the path's mantle (R9, tools/art/asc_r9.py)      // the chunky berserker's jerkin and belt, and his wolf-pelt mantle (R6 U6, tools/art/r6brute.py), put off for a set's chest; his build and horns stay
  if (at >= 3 && META['asc_crownb_' + h.cls]) L.push('asc_crownb_' + h.cls);      // Ascension X: the crown's far arc, behind the hair and helm
  if (P.beard) L.push(P.beard); if (P.hair) L.push(P.hair); if (helmL) L.push(helmL);
  if (whole && helmL && META['sw_' + whole + '_top']) L.push('sw_' + whole + '_top');      /* (the Oathbound's winged crest) */
  if (h.sub && META['hp_' + h.sub] && !(fk && META[fk + '_top'])) L.push('hp_' + h.sub);      /* (a form's crest takes the path's place on the head) */
  if (fk && META[fk + '_top']) L.push(fk + '_top');
  if (look.brute && META.hpelt_brute_horns) L.push('hpelt_brute_horns');
  if (at >= 3 && META['asc_crown_' + h.cls]) L.push('asc_crown_' + h.cls);      // Ascension X: the calling's crown of light      // his horns, whatever helm he wears (R6 U6)
  if (g.offhand){ const o = held('ho', h.cls, g.offhand); if (o) L.push(o); }
  let w = g.weapon ? held('hw', h.cls, g.weapon) : null;
  if (!w){ const [k, v] = DEF[h.cls] || []; w = `hw_${h.cls}_${k}_${v}_unc_1`; }
  L.push(w);
  { const who = h.name || null; for (let i = 0; i < L.length; i++){ const n = L[i], it = n === w ? g.weapon : /^ho_/.test(n) ? g.offhand : n === body ? g.chest : /^hgl_/.test(n) ? g.gloves : /^hbt_/.test(n) ? g.boots : n === helmL ? g.helm : null; if (it) L[i] = looked(n, it, who, whole); } }      // each piece's look from its name (view/namelook.js, iq-m5-304)
  if (look.brute) for (let i = 0; i < L.length; i++) if (/^hw_berserker_/.test(L[i]) && META[L[i] + '_bru']) L[i] += '_bru';      // the chunky berserker's oversized weapon (R6 U6, tools/art/r6weapons.py)
  h._lk = key; h._layers = L.filter(n => META[n]); h._layers.build = look.build; h._layers.brute = !!look.brute; h._layers.asc = at; h._layers.ascCol = ASC_COL[h.cls] || '#f6cc58'; h._layers.fit = fitKinds(g); h._layers.fitCol = Object.fromEntries(h._layers.fit.map(k => [k, (FIT_BY_K[k] || {}).col])); return h._layers;      // (a hero's fittings drawn by the rig, iq-m5-189)
}
/* armour by type (iq-m5-242, sim/armourtype.js, tools/art/armour242.py): each layer by how the piece is made, in the
   calling's cut, a named legendary its own design; the older layers by calling and rarity when there is none */
function bodyOf(cls, it, t){
  if (it && it.unique && META[`hb_${cls}_u_${it.unique}_${it.rar}`]) return `hb_${cls}_u_${it.unique}_${it.rar}`;
  if (it && nKey(it) && META[`hb_${cls}_n_${nKey(it)}`]) return `hb_${cls}_n_${nKey(it)}`;
  const n = t ? `hb_${cls}_${t}_${plain(it)}` : null; return n && META[n] ? n : 'hb_' + cls + '_' + plain(it);
}
function headOf(cls, it){
  if (!it) return null;
  if (it.unique && META[`hh_${cls}_u_${it.unique}_${it.rar}`]) return `hh_${cls}_u_${it.unique}_${it.rar}`;
  if (nKey(it) && META[`hh_${cls}_n_${nKey(it)}`]) return `hh_${cls}_n_${nKey(it)}`;
  const t = typeOf(it), b3 = bandOf(it) === 3 ? '_3' : '';
  if (t){ const n = `hh_${cls}_${t}_${plain(it)}`; if (META[n + b3]) return n + b3; if (META[n]) return n; }
  const hh = 'hh_' + cls + '_' + plain(it); return b3 && META[hh + '_3'] ? hh + '_3' : hh;
}
function feetOf(p, cls, it, u){
  if (it.unique === u && META[`${p}_u_${u}_${it.rar}`]) return `${p}_u_${u}_${it.rar}`;
  if (it.unique && META[`${p}_u_${it.unique}_${it.rar}`]) return `${p}_u_${it.unique}_${it.rar}`;      // the south's gloves and boots uniques (iq-m5-353)
  if (nKey(it) && META[`${p}_n_${nKey(it)}`]) return `${p}_n_${nKey(it)}`;
  const t = typeOf(it), n = t ? `${p}_${t}_${plain(it)}_${bandOf(it)}` : null;
  return n && META[n] ? n : `${p}_${cls}_${plain(it)}_${bandOf(it)}`;
}
/* the head of a hero as a portrait: the person, the clothes' collar, the hair, beard and helm, cropped round the head and
   drawn at twice the size into a box (x, y the box's top-left, z its scale over the 8x8 crop: 2 fills 16x16) */
export function drawPortrait(g, layers, x, y, z){
  z = z || 2; const X0 = 13 - 4, Y0 = 34 - 30, W = 8;      // (the crop: x 9..16, rows 4..11 of the figure's canvas, feet at 13, 34)
  g.save(); g.beginPath(); g.rect(x, y, W*z, W*z); g.clip();
  for (const n of layers){ if (/^(hw_|ho_|hc_)/.test(n)) continue; const m = META[n]; if (!m) continue;
    g.drawImage(pageImg(m), m[0], m[1], m[2], m[3], x + (13 - m[4] - X0)*z, y + (34 - m[5] - Y0)*z, m[2]*z, m[3]*z); }
  g.restore();
}
const ICON_SLOT = {helm: 1, chest: 1, gloves: 1, boots: 1};
/* the icon for an item: its base in its material, or its unique's own; the older icon when there is none */
export function itemIcon(it){ return looked(itemIcon0(it), it); }
function itemIcon0(it){
  if (!it) return 'ic_trinket';
  if (it.unique && META[`ic_u_${it.unique}_${it.rar}`]) return `ic_u_${it.unique}_${it.rar}`;
  if (nKey(it) && META[`ic_n_${nKey(it)}`]) return `ic_n_${nKey(it)}`;
  if (it.set && META[`ic_st_${it.set.id}_${it.set.p}`]) return `ic_st_${it.set.id}_${it.set.p}`;      // a set piece's own icon (iq-m5-217)
  if (it.beast && META['ic_wb_' + it.beast]) return 'ic_wb_' + it.beast;      // a great beast's prize, its own icon (iq-m5-277)
  const slot = it.slot === 'ring2' ? 'ring' : it.slot, m = mat(it);
  const key = ICON_SLOT[slot] ? `${slot}_${it.kind}` : slot === 'ring' || slot === 'amulet' || slot === 'trinket' ? `${slot}_${variantOf(Object.assign({}, it, {kind: slot}))}` : it.kind === 'quiver' ? 'quiver' : `${it.kind}_${variantOf(it)}`;
  const n = `ic_${key}_${m}`; return META[n] ? n : META[`ic_${key}_epi`] && (m === 'leg' || m === 'anc') ? `ic_${key}_epi` : 'ic_' + it.ic;
}
/* the opaque box of a sprite (its pixels from the atlas), for the motes round a weapon */
const BOX = new Map();
function boxOf(n){
  if (BOX.has(n)) return BOX.get(n); let b = null; const m = META[n];
  if (m && pageImg(m).complete && pageImg(m).width){ try { const [sx, sy, w, h] = m, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(pageImg(m), sx, sy, w, h, 0, 0, w, h);
    const d = q.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y*w + x)*4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 >= 0) b = [x0, y0, x1, y1]; } catch (e) { b = null; } }
  BOX.set(n, b); return b;
}
const RGB = {anc: '255,190,120', leg: '255,200,110', exa: '255,140,165', epi: '214,150,255', rar: '160,210,255'};
/* the finest gear in hand: a legendary or ancestral weapon glows along its outline in its colour, gently pulsing, and a
   few motes drift up off it; a unique off-hand glows more softly; an epic weapon catches a glint now and then.
   R (iq-m5-408): where the rig drew each piece (view/rig.js gearAt: R.at(g, kind) and R.off(name)); without it (a figure
   drawn from its layers as they stand) every piece sits on the anchor as its sprite does. Each effect is laid where its
   own piece was drawn: before, all of them followed the weapon arm, so a shield's glow swung with the weapon and every
   glow on a rigged figure sat a few rows above its piece */
export function gearOutlines(h, layers){ const gear = h.gear || {}, wpn = gear.weapon, off = gear.offhand, O = [];      /* the glowing outlines: [kind, sprite, colour, strength] (tools/police/glow408.mjs) */
  const wl = layers.find(n => n.startsWith('hw_')), ol = layers.find(n => n.startsWith('ho_'));
  if (wpn && wl && wpn.set) O.push(['weap', wl, 'set', 1]);      // a set piece's weapon glows in the sets' own sea-green (sim/setdata.js SET_COL, iq-m5-353), not its rarity's
  else if (wpn && wl && (wpn.rar === 'exa' || wpn.rar === 'leg' || wpn.rar === 'anc')) O.push(['weap', wl, wpn.rar, 1]);
  if (off && ol && (off.unique || off.pw) && (off.rar === 'leg' || off.rar === 'anc')) O.push(['off', ol, off.rar, .55]);
  return O; }
export function drawGearFx(g, h, layers, x, y, flip, s, now, R){
  s = s || 1; const gear = h.gear || {}, wpn = gear.weapon, off = gear.offhand;
  const wl = layers.find(n => n.startsWith('hw_')), ol0 = layers.find(n => n.startsWith('ho_')), ol = ol0 && R ? R.off(ol0) : ol0;
  /* (15 Dec) each piece's effects gathered and laid in one pass a piece: one move to the piece, and behind the body one picture
     for them all, not one for each (the night raid's frame work: 28 ms against 22 with a pass for every effect) */
  const Q = new Map(), on = (kind, fn) => { if (!R) return fn(g); let L = Q.get(kind); if (!L) Q.set(kind, L = []); L.push(fn); };
  for (const [kind, n, rar, k] of gearOutlines(h, layers)) on(kind, q => { const m = kind === 'off' ? ol : n, t = now + (kind === 'off' ? 1.3 : 0);
    if (k < 1){ q.save(); q.globalAlpha = k; weaponGlow(q, m, x, y, flip, s, rar, t); q.restore(); } else weaponGlow(q, m, x, y, flip, s, rar, t);
    motes(q, m, x, y, flip, s, rar === 'set' ? '120,230,200' : RGB[rar], now + (kind === 'off' ? 2.1 : 0), kind === 'off' || rar === 'exa' ? 2 : rar === 'anc' ? 4 : 3); });
  if (wpn && wl && wpn.rar === 'epi') on('weap', q => { const b = boxOf(wl), m = META[wl]; if (b){ const cyc = (now*.45 + (x*.013)) % 2.6; if (cyc < .35){ const k = cyc/.35, [, , w, , ax, ay] = m;
      const tx = flip ? w - 1 - b[2] : b[2], px = Math.round(x + (tx - (flip ? w - 1 - ax : ax))*s), py = Math.round(y + (b[1] + 1 - ay)*s), r = Math.sin(k*Math.PI)*2.5*s;
      q.save(); q.globalCompositeOperation = 'lighter'; q.fillStyle = `rgba(255,240,255,${(Math.sin(k*Math.PI)*.9).toFixed(2)})`; q.fillRect(px - Math.round(r), py, Math.round(r*2) + 1, s); q.fillRect(px, py - Math.round(r), s, Math.round(r*2) + 1); q.restore(); } } });
  if (wpn && wl && wpn.sky) on('weap', q => skySheen(q, wl, x, y, flip, s, now));      // a skyiron piece (iq-m5-219)
  for (const [slot, pre, kind] of TOWER_LAYER){ const it = gear[slot]; if (!it || !it.tlook) continue; const n0 = layers.find(q => pre.some(p => q.startsWith(p))); if (!n0) continue;      /* a tower look worn over the piece (R10 U8): the Spire's starlit sheen, the Roots' violet glow; a look only */
    const T = TOWER_LOOK[it.tlook], n = kind === 'off' ? ol : n0; if (!T) continue; on(kind, q => { skySheen(q, n, x, y, flip, s, now + slot.length*.7, T.sheen); motes(q, n, x, y, flip, s, T.mote, now + slot.length*.3, slot === 'weapon' ? 3 : 2); }); }
  { const cl = layers.find(n => n.startsWith('asc_crown_')); if (cl) on('head', q => { crownGlow(q, cl, x, y, flip, s, now); motes(q, cl, x, y, flip, s, '255,244,200', now + .4, 3); }); }      // Ascension X: the crown's soft glow and rising motes (R9)
  if (wpn && wl && wpn.finish) on('weap', q => motes(q, wl, x, y, flip, s, wpn.finish === 'star' ? '255,236,168' : '196,232,255', now + 1.1, 2));      // rime- or star-forged (R9): a cold or a starlit drift off it
  if (wpn && wl && wpn.beast && PRIZES[wpn.beast]) on('weap', q => motes(q, wl, x, y, flip, s, PRIZES[wpn.beast].glow, now + .7, 3));      // a great beast's prize: its colour drifting off it (iq-m5-277)
  if (off && ol && off.beast && PRIZES[off.beast]) on('off', q => motes(q, ol, x, y, flip, s, PRIZES[off.beast].glow, now + 1.9, 2));
  if (setBody(gear.chest)) on('body', q => setLight(q, h, gear.chest, x, y, flip, s, now, R));      // a set's chest: its glint and its stone's slow glow
  for (const [kind, L] of Q){ if (kind === 'weap' ? R.behind : kind === 'off' && R.offBehind){ behind(g, R, kind, x, y, s, q => { for (const fn of L){ q.globalCompositeOperation = 'lighter'; fn(q); } }); continue; }      // (added on the one picture, as each was added on the scene)
    g.save(); R.at(g, kind); for (const fn of L) fn(g); g.restore(); }
}
/* what glows off a weapon or a quiver drawn behind the body (iq-m5-408): drawn on a picture of its own, the figure cut out of it (as it
   covers the weapon itself), then laid added as it would have been; at its full strength where it shows */
const BEH = {c: null, gl: null};
function behind(g, R, kind, x, y, s, fn){ if (typeof document === 'undefined') return; if (g.aside && g.aside(q => { R.at(q, kind); fn(q); }, R.cover)) return;      /* (425: on the chip made aside with the frame's others, gfx/glbatch.js) */ const w = 112*s, h = 112*s, X = Math.round(x - 56*s), Y = Math.round(y - 84*s);
  const gpu = !!g.__gpu; let c = gpu ? BEH.gl : BEH.c;      // (GPU mode, WebGL stage 3: the glow's picture kept on the chip, so it is not sent there each frame)
  if (gpu && !(c && c.chip === g.chip)){ c = BEH.gl = g.layer(Math.ceil(w), Math.ceil(h)); }
  if (!c || c.width < w || c.height < h){ if (gpu){ c.width = Math.max(c.width, Math.ceil(w)); c.height = Math.max(c.height, Math.ceil(h)); } else { c = BEH.c = document.createElement('canvas'); c.width = w; c.height = h; } }      /* (drawlint: one kept picture, cleared a use) */
  const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, c.width, c.height); q.imageSmoothingEnabled = false;
  q.setTransform(1, 0, 0, 1, -X, -Y); q.save(); R.at(q, kind); fn(q); q.restore(); R.cover(q); q.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(c, 0, 0, w, h, X, Y, w, h); g.restore(); }
/* skyiron's own look (iq-m5-219): the meteoric iron's cold blue-grey catching the light, a sheen that runs down the
   piece's length now and then (the skyiron ramp of view/propart.js: #b8c4dc lightest, #66708e its middle) */
export const TOWER_LOOK = {spire: {name: 'the Spire\'s starlit sheen', sheen: ['255,246,216', '188,216,255'], mote: '255,244,214'}, roots: {name: 'the Roots\' violet glow', sheen: ['216,176,255', '120,68,200'], mote: '196,150,255'}};
const TOWER_LAYER = [['weapon', ['hw_'], 'weap'], ['offhand', ['ho_'], 'off'], ['helm', ['hh_'], 'head'], ['chest', ['ha_', 'hb_'], 'body'], ['gloves', ['hgl_'], 'body'], ['boots', ['hbt_'], 'body']];
function skySheen(g, n, x, y, flip, s, now, col){ const b = boxOf(n), m = META[n]; if (!b || !m) return; const [, , w, , ax0, ay] = m, ax = flip ? w - 1 - ax0 : ax0;
  const cyc = (now*.38 + x*.011) % 3.2; if (cyc > 1) return; const bx0 = flip ? w - 1 - b[2] : b[0], bx1 = flip ? w - 1 - b[0] : b[2];
  const sy = b[1] + (b[3] - b[1])*cyc, sx = bx0 + (bx1 - bx0)*(flip ? cyc : 1 - cyc), px = Math.round(x + (sx - ax)*s), py = Math.round(y + (sy - ay)*s), a = Math.sin(cyc*Math.PI);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${col ? col[0] : '184,196,220'},${(a*.75).toFixed(2)})`; g.fillRect(px, py, s, 2*s); g.fillStyle = `rgba(${col ? col[1] : '102,112,142'},${(a*.35).toFixed(2)})`; g.fillRect(px - s, py - s, 3*s, 4*s); g.restore(); }
/* a set's chest is alive (the user, 24 Dec: "make sure they have some fanciness"): a glint slides down across it now and then, and the stone on
   a legendary or ancestral one glows slowly (an ancestral's brighter, a glint at each shoulder with it), each hero in their own time; a
   few added pixels, no picture kept. SET_GEM: where the stone sits on the 26x40 canvas, feet at 13, 34 (tools/art/setsuits430.py) */
const phaseOf = h => { const n = String(h.name || h.id || ''); let k = 7; for (let i = 0; i < n.length; i++) k = (k*31 + n.charCodeAt(i)) % 9973; return k/997; };
function setLight(g, h, it, x, y, flip, s, now, R){ const ph = phaseOf(h), anc = it.rar === 'anc', G = R && R.view === 'back' ? null : SET_GEM[it.set.id], cyc = (now*.9 + ph) % (anc ? 3.4 : 4.4);
  const px = (cx, cy) => [Math.round(x + (flip ? 12 - cx : cx - 13)*s), Math.round(y + (cy - 34 + (!R ? 0 : cy < 17 ? 2 : cy < 19 ? 1 : 0))*s)];      /* (the sturdier cut brings the rows over 17 and 19 down past the rig's middle of the body, rigdata.js PROP) */
  if (!G && cyc > 1) return; g.save(); g.globalCompositeOperation = 'lighter';
  if (G){ const k = .5 + .5*Math.sin(now*1.7 + ph*3), [a, b] = px(G[0], G[1]); g.fillStyle = `rgba(${G[2]},${((anc ? .3 : .2) + .3*k).toFixed(2)})`; g.fillRect(a - s, b, 3*s, s); g.fillRect(a, b - s, s, 3*s); if (k > .7) g.fillRect(a, b, s, s); }
  if (cyc <= 1){ const v = Math.sin(cyc*Math.PI); g.fillStyle = `rgba(255,246,220,${(v*.55).toFixed(2)})`;
    for (let i = 0; i < 4; i++){ const [a, b] = px(10 + i*2, 11 + cyc*11 - i); g.fillRect(a, b, s, 2*s); }
    if (anc) for (const cx of [6, 20]){ const [a, b] = px(cx, 13); g.fillRect(a - s, b, 3*s, s); g.fillRect(a, b - s, s, 3*s); } }
  g.restore(); }
/* the crown of light's glow: a soft pulse over its box, in 'lighter' (cheap: one ellipse a frame) */
function crownGlow(g, n, x, y, flip, s, now){ const b = boxOf(n), m = META[n]; if (!b || !m) return; const [, , w, , ax0, ay] = m, ax = flip ? w - 1 - ax0 : ax0;
  const cx = x + ((b[0] + b[2])/2 - (flip ? w - 1 - ax : ax))*s*(flip ? -1 : 1), cy = y + ((b[1] + b[3])/2 - ay)*s, a = .16 + .06*Math.sin(now*2.2);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,236,170,${a.toFixed(3)})`; g.beginPath(); g.ellipse(cx, cy, (b[2] - b[0] + 6)*s/2, (b[3] - b[1] + 5)*s/2, 0, 0, Math.PI*2); g.fill(); g.restore(); }
/* a mote as one kept picture (iq-m5-407): its bright pixel and its halo added together, laid added (in 'lighter' the sum is the
   same as the two rects laid one after the other); by colour, scale and the two strengths, as the rects' own colour strings */
const MOTES = new Map();
function moteCv(rgb, s, a1, a2){ if (typeof document === 'undefined') return null; const key = rgb + '|' + s + '|' + a1 + '|' + a2; let c = MOTES.get(key);
  if (!c){ c = document.createElement('canvas'); c.width = c.height = 3*s; const q = c.getContext('2d'); q.globalCompositeOperation = 'lighter';      /* (drawlint: kept in MOTES, made once a strength) */
    q.fillStyle = `rgba(${rgb},${a1})`; q.fillRect(s, s, s, s); q.fillStyle = `rgba(${rgb},${a2})`; q.fillRect(0, 0, 3*s, 3*s); if (MOTES.size > 1500) MOTES.clear(); MOTES.set(key, c); }
  return c; }
function motes(g, n, x, y, flip, s, rgb, now, k){
  const b = boxOf(n), m = META[n]; if (!b || !m) return; const [, , w, , ax0, ay] = m, ax = flip ? w - 1 - ax0 : ax0, bx0 = flip ? w - 1 - b[2] : b[0], bx1 = flip ? w - 1 - b[0] : b[2];
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < k; i++){ const t = now*.55 + i/k, ph = t % 1, cyc = Math.floor(t), sx = bx0 + ((cyc*7 + i*13) % Math.max(1, bx1 - bx0 + 1)), sy = b[1] + (b[3] - b[1])*(.35 + ((cyc*5 + i*3) % 7)/14);
    const px = Math.round(x + (sx - ax)*s + Math.sin(now*2 + i*2.1)*s), py = Math.round(y + (sy - ay)*s - ph*12*s), a = Math.sin(ph*Math.PI);
    const a1 = (a*.9).toFixed(2), a2 = (a*.25).toFixed(2), M = moteCv(rgb, s, a1, a2); if (M){ g.drawImage(M, px - s, py - s); continue; }      /* (one kept picture a mote: the same two added rects, iq-m5-407) */
    g.fillStyle = `rgba(${rgb},${a1})`; g.fillRect(px, py, s, s); g.fillStyle = `rgba(${rgb},${a2})`; g.fillRect(px - s, py - s, 3*s, 3*s); }
  g.restore();
}
useArt({gearLayers, figTint});
