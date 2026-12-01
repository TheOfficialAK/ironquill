/* The mass grammar (BC2, iq-m5-307; the buildings design, signed off 17 Nov: D1A footprints kept, D2B the Quarter then
   towns' landmarks, homes simple). A building is put together from masses, each with its own walls and roof, joined
   where they meet (drawn as one solid: each surface where it is nearest); the World Builder picks them by the building's kind, its tier and (for towns, BC6) its country, always
   inside the footprint the sim already uses, so doors, rooms, paths, raids and saves are untouched. Anything not yet
   given a shape keeps the old box (an empty list).

   A mass (footprint tiles, x east and y south from the building's north-west corner; the south face is A, the east B):
     k      'wing' (a cross wing, its gable to the front), 'tower', 'stack' (a great chimney), 'clerestory' (a raised
            row of high windows down the middle), 'turret' (a round corner tower), 'porch' (a gatehouse porch over the door)
     x0..y1 its rect, z its eaves (px above the ground; the main range's are hz)
     roof   'gx' / 'gy' (a gable with its ridge along x or y), 'hip', 'pyr', 'spire', 'crenel'; round: a cone (cap px)
     and its dress: bell, clock, rose (a round window in its gable), flag, vane (a finial: 'ball', 'cross', 'vane')
   over: what the main range changes with its masses (a flat roof behind battlements, the bell cote given up to a tower,
   mainOff when the masses are the whole building: the Map Room's round tower) */

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/* each Quarter building by its use: fn(sp) => {masses, over}; sp: w, h, hz (the eaves), zr (the main ridge), tier, doors, ridge */
export const MASS_RULES = {
  /* the great hall, grand by its condition (BC3, iq-m5-308; the design D3A: a clock and bell tower at V, begun at III, its
     bell rung for a raid and at a great win): III a cross wing for the high table at its west end, the base of the tower
     at its east front corner, tall windows with tracery; IV the tower to its belfry, the wing's rose window; V the clock
     and bell tower under its spire, the gatehouse porch over the great door with the guild's arms carved over its arch,
     pinnacles on its battlements */
  /* (iq-m5-336a, the design's table: II a porch over the great door, its steps the sim's; III the clerestory down the nave;
     IV the tower with the guild's banner; V the gatehouse porch and the side aisles, sim/hallgrid.js ROOM_GROW) */
  g_great: s => { const dm0 = (s.doors || []).find(d => d.side === 'A'), cx0 = dm0 ? dm0.at : s.w/2;
    if (s.tier < 3) return {masses: s.tier >= 2 ? [{k: 'wing', x0: cx0 - 2.2, y0: s.h - 1.8, x1: cx0 + 2.2, y1: s.h, z: s.hz - 8, roof: 'gy'}] : []};
    const ww = lim(s.w*.26, 4, 6.5), ts = lim(s.w*.17, 3, 4), out = [];
    out.push({k: 'wing', x0: 0, y0: 0, x1: ww, y1: s.h, z: s.hz + 26, roof: 'gy', rose: s.tier >= 4});
    out.push({k: 'clerestory', x0: ww + .4, y0: 1, x1: s.w - ts - .4, y1: s.h - ts - .4, z: s.hz + 12, roof: 'gx'});
    if (s.tier < 5) out.push({k: 'wing', x0: Math.max(ww + .1, cx0 - 2.2), y0: s.h - 1.8, x1: Math.min(s.w - ts - .1, cx0 + 2.2), y1: s.h, z: s.hz - 6, roof: 'gy'});      // the porch kept till the gatehouse takes its place
    out.push(s.tier === 3 ? {k: 'tower', x0: s.w - ts, y0: s.h - ts, x1: s.w, y1: s.h, z: s.hz + 30, roof: 'crenel'}
      : s.tier === 4 ? {k: 'tower', x0: s.w - ts, y0: s.h - ts, x1: s.w, y1: s.h, z: s.zr + 26, roof: 'pyr', bell: true, flag: true}
      : {k: 'tower', x0: s.w - ts, y0: s.h - ts, x1: s.w, y1: s.h, z: s.zr + 58, roof: 'spire', roofMat: 'copper', bell: true, clock: true, vane: 'vane'});
    if (s.tier >= 5){ const dm = (s.doors || []).find(d => d.side === 'A'), cx = dm ? dm.at : s.w/2, pw = 2.6; out.push({k: 'porch', x0: Math.max(ww + .1, cx - pw), y0: s.h - 2.2, x1: Math.min(s.w - ts - .1, cx + pw), y1: s.h, z: s.hz + 24, roof: 'crenel', arms: true, pinnacles: true, flag: true}); }
    return {masses: out, over: {lancet: true, arched: true}}; },
  // a long range under its roof, a stair tower at its south-east corner from tier II (taller with each tier)
  g_barracks: s => ({masses: s.tier >= 2 ? [{k: 'tower', x0: s.w - 2.4, y0: s.h - 2.4, x1: s.w, y1: s.h, z: s.zr - 8 + s.tier*4, roof: 'pyr', vane: s.tier >= 5 ? 'vane' : null}] : []}),
  // two gables to the front, each a cross gable over the long range; the brewhouse's louvre at V (the spec's cupola)
  g_tavern: s => { const gw = lim(s.w*.26, 3, 4.4), y0 = s.h*.3; return {masses: [{k: 'wing', x0: .6, y0, x1: .6 + gw, y1: s.h, z: s.hz, roof: 'gy'}, {k: 'wing', x0: s.w - .6 - gw, y0, x1: s.w - .6, y1: s.h, z: s.hz, roof: 'gy'}]}; },
  // an H: two wards, one at each end, taller than the low cloister between
  g_infirmary: s => { const ww = lim(s.w*.28, 3, 4.5), z = s.hz + (s.tier >= 4 ? 12 : 6); return {masses: [{k: 'wing', x0: 0, y0: 0, x1: ww, y1: s.h, z, roof: 'gy'}, {k: 'wing', x0: s.w - ww, y0: 0, x1: s.w, y1: s.h, z, roof: 'gy'}]}; },
  // the reading room with a square tower at its west end, a lantern (the vane) over the map table at V
  g_archive: s => ({masses: s.tier >= 2 ? [{k: 'tower', x0: .2, y0: s.h - 3.2, x1: 3.2, y1: s.h, z: s.zr + 4 + s.tier*4, roof: s.tier >= 5 ? 'spire' : 'pyr', vane: s.tier >= 5 ? 'ball' : null}] : [], over: {cupola: false}}),
  // the great square chimney rising beside the ridge, a second stack at IV
  g_forge: s => ({masses: [{k: 'stack', x0: s.w - 2.6, y0: .8, x1: s.w - 1.2, y1: 2.2, z: s.zr + 14, roof: 'stack'}].concat(s.tier >= 4 ? [{k: 'stack', x0: 1.2, y0: .8, x1: 2.3, y1: 1.9, z: s.zr + 6, roof: 'stack'}] : []), over: {bigChim: false, chim: 0}}),
  // a stout store with a round turret at its south-east corner from tier III
  g_armoury: s => { const dm = (s.doors || []).find(d => d.side === 'A'), cx = dm ? dm.at : s.w/2, out = s.tier >= 3 ? [{k: 'turret', round: true, x0: s.w - 2.2, y0: s.h - 2.2, x1: s.w, y1: s.h, z: s.zr - 6, cap: 20, vane: 'ball'}] : [];
    if (s.tier >= 5) out.push({k: 'porch', x0: Math.max(.2, cx - 1.6), y0: s.h - 1.6, x1: Math.min(s.w - 2.4, cx + 1.6), y1: s.h, z: s.hz + 10, roof: 'crenel', arms: true, flag: true});      // V the gallery of arms over its door (iq-m5-336a)
    return {masses: out}; },
  // the nave with its bell tower at the front corner (begun at II, a spire from IV), the rose window in the gable
  g_chapel: s => ({masses: s.tier >= 2 ? [{k: 'tower', x0: s.w - 3, y0: s.h - 3, x1: s.w, y1: s.h, z: s.zr - 12 + s.tier*6, roof: s.tier >= 4 ? 'spire' : 'pyr', bell: true, vane: 'cross'}] : [], over: s.tier >= 2 ? {cote: false, cupola: false} : {}}),
  // squat and thick-walled under a flat roof behind battlements
  g_vault: () => ({masses: [], over: {roof: 'crenel'}}),
  // the long gallery with its clerestory of high windows from tier III
  g_trophy: s => ({masses: s.tier >= 3 ? [{k: 'clerestory', x0: 1.5, y0: s.h*.3, x1: s.w - 1.5, y1: s.h*.7, z: s.hz + Math.round((s.zr - s.hz)*.55), roof: 'gx'}] : [], over: {cupola: false}}),
  // a round tower under a cone, the whole building
  g_maproom: s => ({masses: [{k: 'turret', round: true, main: true, x0: 0, y0: 0, x1: s.w, y1: s.h, z: s.hz, cap: Math.round(Math.min(s.w, s.h)*16*.75), flag: true}], over: {mainOff: true}}),
  // the gate lodge: an arch between two towers
  g_gatelodge: s => ({masses: [{k: 'tower', x0: 0, y0: s.h - 2.2, x1: 2.2, y1: s.h, z: s.zr - 4, roof: 'crenel'}, {k: 'tower', x0: s.w - 2.2, y0: s.h - 2.2, x1: s.w, y1: s.h, z: s.zr - 4, roof: 'crenel', flag: true}]}),
  // the guest house: a cross wing at one end
  g_guest: s => ({masses: [{k: 'wing', x0: s.w - lim(s.w*.34, 3, 4.6), y0: 0, x1: s.w, y1: s.h, z: s.hz + 4, roof: 'gy'}]}),
  // the staff house (iq-m5-349, sim/staffhouse.js): a long servants' range with a great stack at each gable end (the common
  // room's hearth and the dormitory's), its front a small cross gable over the door's end, lower than the range's ridge
  g_staffhouse: s => ({masses: [{k: 'stack', x0: .35, y0: s.h*.38, x1: 1.45, y1: s.h*.38 + 1.15, z: s.zr + 7, roof: 'stack'}, {k: 'stack', x0: s.w - 1.45, y0: s.h*.38, x1: s.w - .35, y1: s.h*.38 + 1.15, z: s.zr + 7, roof: 'stack'},
    {k: 'wing', x0: s.w - lim(s.w*.22, 3, 4.4) - 1.6, y0: s.h*.45, x1: s.w - 1.6, y1: s.h, z: s.hz - 2, roof: 'gy'}], over: {chim: 0}}),
  // the library: a cross wing with the rose of its reading room; the hall of heroes: a clerestory as the trophy gallery's
  g_library: s => ({masses: [{k: 'wing', x0: 0, y0: 0, x1: lim(s.w*.34, 3, 5), y1: s.h, z: s.hz + 8, roof: 'gy', rose: true}]}),
  g_heroes: s => ({masses: [{k: 'clerestory', x0: 1.5, y0: s.h*.3, x1: s.w - 1.5, y1: s.h*.7, z: s.hz + Math.round((s.zr - s.hz)*.55), roof: 'gx'}]}),
  g_observatory: s => { const r = Math.min(s.w, s.h); return s.w === s.h ? {masses: [{k: 'turret', round: true, main: true, x0: 0, y0: 0, x1: s.w, y1: s.h, z: s.hz, cap: Math.round(r*16*.55), vane: 'ball'}], over: {mainOff: true}}
    : {masses: [{k: 'turret', round: true, x0: s.w - r, y0: s.h - r, x1: s.w, y1: s.h, z: s.zr + 6, cap: Math.round(r*16*.5), vane: 'ball'}]}; },      // (a domed tower on its square end, the reading range beside it)
  // the Ward: the mess hall's two front gables, the Bunkhouse's stair tower, Captains' Row a gable to each small house,
  // the Long Barracks a stair tower at each end, the Garrison Keep's corner turrets at its top
  g_mess: s => { const gw = lim(s.w*.24, 3, 4); return {masses: [{k: 'wing', x0: s.w*.5 - gw/2, y0: s.h*.35, x1: s.w*.5 + gw/2, y1: s.h, z: s.hz, roof: 'gy'}]}; },
  g_bunkhouse: s => ({masses: [{k: 'tower', x0: s.w - 2.2, y0: s.h - 2.2, x1: s.w, y1: s.h, z: s.zr - 4, roof: 'pyr'}]}),
  g_captains: s => { const n = Math.max(2, Math.floor(s.w/3.2)), gw = s.w/n, out = []; for (let k = 0; k < n; k++) out.push({k: 'wing', x0: k*gw + .35, y0: s.h*.4, x1: (k + 1)*gw - .35, y1: s.h, z: s.hz, roof: 'gy'}); return {masses: out}; },
  g_longbarracks: s => ({masses: [{k: 'tower', x0: 0, y0: s.h - 2.2, x1: 2.2, y1: s.h, z: s.zr - 4, roof: 'pyr'}, {k: 'tower', x0: s.w - 2.2, y0: s.h - 2.2, x1: s.w, y1: s.h, z: s.zr - 4, roof: 'pyr'}]})
};

/* towns' landmarks in their country's style (BC6, iq-m5-309; the design D2B: the civic buildings and landmarks shaped,
   homes and small shops kept simple so the landmarks read from across a town). By the place's style (src/world/rules.js
   PLACE_STYLE): Vellmarch's towns and villages a square tower with battlements; Highmoor and the Heartland's capital
   gables to the street (cross wings); Saltmere's coast a lookout tower under a little cap; the Cinder Reach a basalt tower
   and a furnace stack; the Frostspine a round stone tower under its cone; the Gloamfen's long halls kept long and low
   under their steep reeds. The north (the weald, the fells) waits for its own (M6.7 on): never a southern piece renamed */
export const LANDMARKS = new Set(['courthall', 'lawhouse', 'militiahall', 'mcompanies', 'seathall', 'customhouse', 'assayhouse', 'meadhall', 'longhouse', 'manor', 'bank', 'library', 'churchhouse', 'cuttershall', 'anvilhall', 'sagahouse']);
export const TOWN_MASS = {
  village: s => [tower(s, 'crenel', s.zr - 6)], town: s => [tower(s, 'crenel', s.zr + 2)],
  capital: s => { const gw = lim(s.w*.28, 2.6, 4.2); return s.w >= 7 ? [{k: 'wing', x0: 0, y0: s.h*.25, x1: gw, y1: s.h, z: s.hz + 6, roof: 'gy'}, {k: 'wing', x0: s.w - gw, y0: s.h*.25, x1: s.w, y1: s.h, z: s.hz + 6, roof: 'gy'}] : [{k: 'wing', x0: s.w - gw, y0: 0, x1: s.w, y1: s.h, z: s.hz + 6, roof: 'gy'}]; },
  port: s => [tower(s, 'pyr', s.zr + 10, 2)],
  mining: s => [tower(s, 'crenel', s.zr + 6), {k: 'stack', x0: .6, y0: .6, x1: 1.8, y1: 1.8, z: s.zr + 12, roof: 'stack'}],
  hold: s => { const r = lim(Math.min(s.w, s.h)*.4, 2, 3); const x0 = s.doorAt != null && s.doorAt > s.w/2 ? 0 : s.w - r; return [{k: 'turret', round: true, x0, y0: s.h - r, x1: x0 + r, y1: s.h, z: s.zr - 4, cap: Math.round(r*16*.7), mat: 'stone'}]; },      // (a round stone tower)
  stilt: () => []
};
/* R10b, buildings redesigned (signed off 1 Dec, docs/designs/buildings-redesign.html: "as recommended"): every town building
   broken into masses by its kind and its country, never one box under one roof; always inside the footprint and never
   over the front door's span (the sim's door stays where it is). By the recommended options: a home in a row of a town or
   city gables to the street (A), a home standing alone a cross wing and a stack (B); an inn a coaching inn's two front
   wings (A), a tavern one gable to the street and a stair tower (B); a shop in a city a gable to the street over its jetty
   and bay (A), a town's a gable and its shutters (B); a temple its spired tower (A, as it had), a shrine its round apse
   (B); a guildhall a clock gable to the street (A); Reedmarsh's fen homes a low lean-to each, their ridges and pitches
   their own (sp.steep, view/buildart.js makeSpec). The country is the place's style (src/world/rules.js PLACE_STYLE) */
export const COUNTRY_OF = {village: 'heart', town: 'heart', capital: 'heart', rival_heart: 'heart', rival_downs: 'heart', port: 'coast', mining: 'cinder', rival_cinder: 'cinder', stilt: 'fen', rival_fen: 'fen'};
const ROWS = new Set(['town', 'capital', 'port', 'mining']), CITY = new Set(['capital', 'port']);
export const SHOPS = new Set(['apothecary', 'jeweller', 'tailor', 'market', 'tradepost', 'arms', 'armoury', 'bakery', 'store', 'chandlery', 'herbhouse']);
const hashOf = s => { let h = (s.seed | 0) ^ 0x9e3779b9; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h ^= h >>> 13; return (h >>> 0)/4294967296; };
/* a span along the front [a, b] clear of the front door (its span .9 either side) */
const clear = (s, a, b) => { const fd = s.doorAt; return fd == null || b < fd - .9 || a > fd + .9; };
/* a gabled wing to the street over [a, b], back to y0 */
const gableTo = (s, a, b, y0, z, o = {}) => { if (!clear(s, a, b)) return []; const cross = 'gy', own = Math.round(Math.min(64, (cross === 'gy' ? b - a : s.h)/2*11*(s.steep || 1)) + 4);      /* (a front gable across the main ridge, which runs along the street when a building takes wings: view/buildart.js makeSpec) */
  return [Object.assign({k: 'wing', x0: a, y0: 0, x1: b, y1: s.h, z, roof: cross, rise: Math.max(own, s.zr - z + 3 + Math.round(hashOf(Object.assign({}, s, {seed: (s.seed | 0) + a*31}))*8))}, o)]; };      /* (its ridge never under the main one: the main roof is cut away beneath it) */      /* (a cross wing the building's full depth: the main roof is cut away over a mass, so a wing stopping short would leave a hole) */
export const KIND_MASS = {
  home: s => { const r = hashOf(s), C = COUNTRY_OF[s.style];
    if (C === 'fen') return s.w >= 4 ? [{k: 'wing', x0: s.w - 1.3, y0: .5, x1: s.w, y1: s.h - .5, z: s.hz - 10, roof: 'gx', low: false}] : [];      // the lean-to on its end
    if (ROWS.has(s.style) && s.w >= 5){ const half = s.w/2, out = []; const lift = r < .5 ? 6 : -4;      // A: gables to the street, each its own height
      out.push(...gableTo(s, .1, half - .05, s.h*.32, s.hz + (r < .5 ? 0 : 8)), ...gableTo(s, half + .05, s.w - .1, s.h*.32, s.hz + 8 + lift));
      if (out.length) return out; }
    const gw = lim(s.w*.38, 2, 3.4), left = s.doorAt != null && s.doorAt > s.w/2, a = left ? 0 : s.w - gw;      // B: a cross wing at the end away from the door, a stack at the other
    return gableTo(s, a, a + gw, 0, s.hz + 4).concat(s.w >= 5 ? [{k: 'stack', x0: left ? s.w - 1.2 : .3, y0: s.h*.35, x1: left ? s.w - .3 : 1.2, y1: s.h*.35 + .9, z: s.zr + 6, roof: 'stack', mat: stackMat(s)}] : []); },
  inn: s => { const ww = lim(s.w*.26, 2.4, 4.2), out = [...gableTo(s, 0, ww, 0, s.hz + 10), ...gableTo(s, s.w - ww, s.w, 0, s.hz + 10)];      // A: the coaching inn's two front wings
    return out.concat([{k: 'stack', x0: s.w*.5 - .5, y0: .3, x1: s.w*.5 + .5, y1: 1.3, z: s.zr + 8, roof: 'stack', mat: stackMat(s)}]); },
  tavern: s => { const left = s.doorAt != null && s.doorAt > s.w/2, gw = lim(s.w*.4, 2.4, 4), a = left ? 0 : s.w - gw, ts = 2.2;      // B: a gable to the street, a stair tower at the back corner
    return gableTo(s, a, a + gw, s.h*.3, s.hz + 6).concat(s.h >= 5 ? [{k: 'tower', x0: left ? s.w - ts : 0, y0: 0, x1: left ? s.w : ts, y1: ts, z: s.zr + 4, roof: 'pyr'}] : []); },
  shop: s => { const left = s.doorAt != null && s.doorAt > s.w/2, gw = lim(s.w*(CITY.has(s.style) ? .45 : .55), 2.2, 4.2), a = left ? 0 : s.w - gw;      // A city or B town: a gable to the street beside the shop door
    return gableTo(s, a, a + gw, s.h*.3, s.hz + (CITY.has(s.style) ? 8 : 2)); },
  /* (a temple keeps its own spired tower, view/buildart.js USE: a clerestory under its steep roof barely showed) */
  shrine: s => { const r = lim(Math.min(s.w, s.h)*.42, 1.6, 2.6), left = s.doorAt != null && s.doorAt > s.w/2;      // B: the round apse at the back corner
    return [{k: 'turret', round: true, x0: left ? 0 : s.w - r, y0: 0, x1: left ? r : s.w, y1: r, z: s.hz + 6, cap: Math.round(r*16*.6)}]; },
  guild: s => { const left = s.doorAt != null && s.doorAt > s.w/2, gw = lim(s.w*.34, 2.6, 4), a = left ? 0 : s.w - gw;      // A: the clock gable to the street
    return gableTo(s, a, a + gw, s.h*.25, s.hz + 18, {clock: true}); }
};
/* a stack is built of stone (the plinth's, else plain stone), never of the walls' logs, lime or plaster */
const stackMat = s => s.base && s.base !== s.wall && !/plaster|whitewash|planks|logs/.test(s.base) ? s.base : 'stone';
const kindOf = svc => SHOPS.has(svc) ? 'shop' : KIND_MASS[svc] ? svc : null;
/* a corner tower away from the front door, its own roof */
function tower(s, roof, z, size){ const ts = lim(size || Math.min(s.w, s.h)*.36, 2, 3.4), x0 = s.doorAt != null && s.doorAt > s.w/2 ? 0 : s.w - ts; return {k: 'tower', x0, y0: s.h - ts, x1: x0 + ts, y1: s.h, z, roof, flag: roof === 'crenel', mat: /plaster|wattle|whitewash/.test(s.wall) && roof === 'crenel' ? 'stone' : null}; }      // (Vellmarch's towers of stone whatever the hall's walls)
export const KIND_OF = svc => kindOf(svc);
export function townMassesOf(sp){ if (sp.poor || sp.cond === 'burned' || sp.kind === 'tent') return [];
  const kind = !(LANDMARKS.has(sp.svc) || sp.work) && kindOf(sp.svc), f = kind ? KIND_MASS[kind] : TOWN_MASS[sp.style]; if (!f || Math.min(sp.w, sp.h) < (kind ? 3.5 : 5)) return [];
  if (kind && !COUNTRY_OF[sp.style] && !/fell|weald|hold|stave|whalebone|amber|lodge|stockade|hollow|trapper|refuge|cloister|redstone/.test(sp.style || '')) return [];      /* (camps, fairs and the guild's own keep theirs) */
  const run = sp.ridge === 'x' ? sp.h/2 : sp.w/2, rise = sp.roof === 'crenel' ? 6 : Math.round(Math.min(50, run*11*(sp.steep || 1)) + 4), fd = (sp.doors || []).find(d => d.side === 'A');
  return (f(Object.assign({}, sp, {zr: sp.hz + rise, doorAt: fd ? fd.at : null})) || []).filter(m => m.x1 - m.x0 > .8 && m.y1 - m.y0 > .8); }

/* the masses for a building's spec (view/buildart.js guildSpec): {masses, over}, else the old box */
export function massesOf(sp){ const R = MASS_RULES[sp.svc]; if (!R || sp.raising || sp.worn) return {masses: [], over: {}};
  const run = sp.ridge === 'x' ? sp.h/2 : sp.w/2, rise = sp.roof === 'crenel' ? 6 : Math.round(Math.min(72, run*11*(sp.steep || 1)) + 4), out = R(Object.assign({}, sp, {zr: sp.hz + rise})) || {}; return {masses: (out.masses || []).filter(m => m.x1 - m.x0 > .8 && m.y1 - m.y0 > .8), over: out.over || {}}; }

/* how tall a mass stands, its roof or cap and finial included (the canvas must hold it) */
export function massTop(m, sp){ const mw = m.x1 - m.x0, mh = m.y1 - m.y0;
  if (m.round) return m.z + (m.cap || Math.round(Math.min(mw, mh)/2*16*1.1)) + 8;
  if (m.roof === 'crenel') return m.z + 14; if (m.roof === 'stack') return m.z + 6;
  if (m.roof === 'spire') return m.z + Math.round(Math.max(mw, mh)*16*2.2) + 8;
  const rise = m.rise || Math.round(Math.min(64, (m.roof === 'gx' ? mh : mw)/2*11*(m.steep || sp.steep || 1)) + 4); return m.z + rise + 8; }

/* the World Builder's own checks (tools/police/masses307.mjs): every mass inside its footprint, above the ground, the high
   ones over the main range's eaves where they rise through its roof, no two masses on the same ground, a round tower
   square in its rect, the door's span kept on the ground floor (no mass closes it) */
export function massFaults(sp, masses){ const out = [], M = masses || [];
  for (const m of M){ if (m.x0 < -1e-6 || m.y0 < -1e-6 || m.x1 > sp.w + 1e-6 || m.y1 > sp.h + 1e-6) out.push(`${sp.svc}: a ${m.k} outside its footprint`);
    if (!(m.z > 0)) out.push(`${sp.svc}: a ${m.k} with no height`);
    if (!m.main && m.k !== 'wing' && m.z <= sp.hz) out.push(`${sp.svc}: a ${m.k} no taller than the eaves it should rise over`);
    if (m.round && Math.abs((m.x1 - m.x0) - (m.y1 - m.y0)) > .05) out.push(`${sp.svc}: a round ${m.k} in a rect not square`); }
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++){ const a = M[i], b = M[j]; if (a.x0 < b.x1 - .01 && b.x0 < a.x1 - .01 && a.y0 < b.y1 - .01 && b.y0 < a.y1 - .01) out.push(`${sp.svc}: two masses on the same ground (${a.k}, ${b.k})`); }
  return out; }
