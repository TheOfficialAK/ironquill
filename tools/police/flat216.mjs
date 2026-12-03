// No flat sprite on any surface (iq-m5-216; the user signed off the history audit's recommendation, 11 Nov). The rule
// tools/police/crossings146.mjs held for the road scenes alone ("nothing outdoors is a flat sprite where a 3D model
// exists") and the user's depth rule (30 Oct: "every asset on every surface must have real depth: cast shadows, contact
// shadows at the base, light and shade; never painted on"), held on every surface the World Builder lays out:
//   towns     every lasting place in the realm (sim/world.js PLACES) and the changing world's own (a new village, a guild
//             village, a caravan's camp, a fair), laid out by view/citymap.js buildCity as the town is drawn
//   quarter   the Guild Quarter at every condition and three ranks (view/hallmap.js HallMap, sim/hallgrid.js)
//   dungeons  two floors of a site of every setting and every crypt kind, sprawling as contracts are, with the view's own
//             dressing (view/dundress.js), and their pieces as the view draws them (src/world/catalogue.js dungeonPieces)
//   scenes    every road scene's map in three countries, the forward camp ('base', view/campmap.js) and the Company's
//             camp by the road ('bivouac', view/campwatch.js), drawn as main.js and the camps draw them
//   realm     the realm map's country as its chunks bake (view/realmmap.js World.bake, on the stand-in canvas of
//             tools/police/lush191stub.mjs), and every piece the living layer draws (putSprite, litOf)
// On each, every thing placed is listed and judged:
//   must3d    a vehicle, a cart, a stall, a bench, a well, a lamp, hay, a fence, casks, sacks or reeds under the sky is
//             never a flat sprite (crossings146 MUST3D): an error
//   3d        a sprite whose 3D model exists (the catalogue's as3d, in3d or d3, or a model of its own name) drawn as its
//             sprite: an error unless the catalogue's entry gives the reason for this case (flat: src/world/rules.js
//             REASONS indoors, woods, searched, scale, each lifting '3d')
//   contact   every sprite drawn stands on its own contact shadow (src/gfx/shade.js spriteShadows, the rule depth.js
//             bakes), but what lies on the ground under 6 px (weeds, flowers, coins); every 3D model placed has a part
//             low enough to lay its contact shadow (view/propart.js paintModel's AO), but what floats (afloat)
//   realm     every piece the realm map draws casts its shadow (shadowOf: its silhouette and the patch at its foot),
//             bakes its own (a bridge's span, a slipway, a jetty, a boat's wake: noShadow 'own'), or is told why
// The counts per surface go in an info line; the advisor names what would want a 3D model next.
import { F, read } from './lib.mjs';
import { stubCanvas } from './lush191stub.mjs';
import { MUST3D } from './crossings146.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LANDS = [{terrain: 'farm', region: 'vellmarch'}, {terrain: 'marsh', region: 'gloamfen'}, {terrain: 'peaks', region: 'frostspine'}];
const LOW_PX = 6;      // a sprite under this lies on the ground (spriteShadows' own threshold for a contact shadow)
// the realm map's living layer: what may be drawn with no shadow under it, and why (putSprite's last argument 0)
const REALM_OWN = {campfire: 'a fire on the ground: its light and glow, never a shadow', coach: 'its own shadow baked under its body, wheels and team (realmart.js vehicleShadow)',
  wagon: 'its own shadow baked under its body, wheels and team (realmart.js vehicleShadow)', shadow: 'it is the shadow itself'};
// the realm map's direct draws that bake their pieces' own cast shadows from each foot (realmart.js: "every piece stands on its own foot and casts its own shadow")
const REALM_SELF = /A\.(siteSprite|sightSprite|hallSeat)\(/;      // (a sight is a siteScene too, its shadows cast inside it: iq-m5-309)

/* ------------------------------------------------------------------ the surfaces, laid out as they are drawn */
async function surfaces(quick){
  const out = [], C = await imp('src/world/catalogue.js');
  // ---- towns
  { const CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js');
    const extra = [{id: 'f216_v', name: 'Brightwell', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board'], dyn: 'village', x: 0, y: 0},
      {id: 'f216_gv', name: 'Quillford', kind: 'town', region: 'vellmarch', node: 'town', size: 2, pop: 44, districts: ['green'], services: ['inn', 'tavern', 'smithy', 'market', 'temple', 'board', 'stables', 'bakery', 'apothecary', 'tailor', 'bathhouse', 'armoury', 'library'], dyn: 'village', guild: true, stage: 2, endow: ['stables', 'bakery', 'apothecary', 'tailor', 'bathhouse', 'armoury', 'library'], x: 0, y: 0},
      {id: 'f216_c', name: 'The Pell caravan', kind: 'camp', region: 'vellmarch', node: 'town', size: 1, pop: 16, districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board'], dyn: 'caravan', x: 0, y: 0},
      {id: 'f216_f', name: 'Rook\'s Fair', kind: 'fair', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], dyn: 'fair', x: 0, y: 0}];
    const places = W.PLACES.concat(W.HIDDEN_PLACES || []).filter(p => !p.dyn); for (const p of extra) W.PLACES.push(p);
    try { for (const P of places.concat(extra)){ let L; try { L = CM.buildCity(P.id); } catch (e){ out.push({surface: 'towns', key: P.name, err: e.message}); continue; }
        const d = L.d; out.push({surface: 'towns', key: `${P.name} (${P.kind})`, props: d.props, sky: i => !!d.sky[i], W: d.W, models: (L.objs || []).concat(L.r3 || []), woods: P.kind === 'camp' || P.kind === 'fair'}); } }
    finally { for (const p of extra){ const i = W.PLACES.indexOf(p); if (i >= 0) W.PLACES.splice(i, 1); } } }
  // ---- the Guild Quarter
  // the hand-drawn stage pieces laid on the grounds (view/guildlivery.js quarterStage: the gate's shields, the mast, bunting): each
  // says how it stands with depth (p.depth), else it is a sticker (iq-m5-365: the gate's shields were flat)
  const GL = await imp('src/view/guildlivery.js'), hmStage = (HV, g) => { try { return GL.quarterStage(HV, Object.assign({heraldry: {div: 'plain', em: 'crown'}}, g)) || []; } catch (e){ return [{err: e.message}]; } };
  { const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), ids = Object.keys(H.ROOMS);
    for (const rank of quick ? ['F', 'B'] : ['F', 'C', 'S']) for (const t of quick ? [0, 2, 5] : [0, 1, 2, 3, 4, 5]){ const rooms = {}; ids.forEach((id, k) => rooms[id] = Math.min(H.maxTier ? H.maxTier(id) : 3, Math.floor(t*(k % 3 === 0 ? 1 : .8)))); rooms.vault = Math.min(5, t);
      const g = {rooms, realm: {rank}, rank, heroes: {}, clock: 5000, relics: {owned: ['crown', 'horn'], shown: ['crown', 'horn']}, trophies: [], vault: {trophies: []}, project: t === 2 ? {room: ids.find(id => !rooms[id]) || null} : null};
      const HV = new HM.HallMap(); HV.sync(g, new Set()); const d = HV.L.d;
      out.push({surface: 'quarter', key: `the Guild Quarter at rank ${rank}, condition ${HV.L.cond}`, props: d.props, sky: i => !!d.sky[i], W: d.W, models: (HV.objs || []).concat(HV.r3 || []), stage: hmStage(HV, g)}); } }
  // ---- dungeons
  { const DG = await imp('src/sim/dungeon.js'), RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js'), ST = await imp('src/sim/settings.js'), DD = await imp('src/view/dundress.js'), PZ = await imp('src/sim/puzzles.js');
    const by = {}; for (const s of RL.SITES){ if (s.dyn) continue; const w = PZ.placeWhere(s), k = w.set === 'crypt' ? 'crypt (' + w.kind + ')' : w.set; (by[k] = by[k] || []).push(s); }
    for (const [k, list] of Object.entries(by)){ for (const s of list.slice(0, quick ? 1 : 2)){ const o = RO.realOpts(s, 101), open = !!(ST.SETTINGS[o.where.set] || {}).open;
      for (let f = 0; f < Math.min(quick ? 1 : 2, o.floors); f++){ let d; try { d = DG.generateFloor(1000 + f*7 + s.id.length, f, Object.assign({}, o, {sprawl: true})); } catch (e){ out.push({surface: 'dungeons', key: `${s.name} floor ${f + 1}`, err: e.message}); continue; }
        const D = DD.dungeonDress(d, o.where), all = d.props.concat(D.props), isFloor = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1;
        const pieces = C.dungeonPieces(d.props, isFloor, {open, dress: all});
        const decals = D.decals.filter(q => /^f_/.test(q.type)).map(q => ({type: q.type, x: q.c + .5, y: q.r + .5, decal: true}));
        out.push({surface: 'dungeons', key: `${s.name} (${k}${open ? ', under the open sky' : ''}) floor ${f + 1}`, props: all.concat(decals), sky: () => open, W: d.W, models: pieces, dungeon: true}); } } } }
  // ---- road scenes, the forward camp and the Company's camp by the road
  { const SC = await imp('src/sim/scene.js'), maps = [...new Set(Object.values(SC.SCENES).map(s => s.map))]; for (const m of ['base', 'bivouac']) if (!maps.includes(m)) maps.push(m);
    for (const m of maps) for (const [li, land0] of LANDS.slice(0, quick ? 2 : 3).entries()){ const land = m === 'bivouac' ? Object.assign({camp: {kit: {}, loc: 'meadow', n: 4}}, land0) : land0; let d;
      try { d = SC.buildArea(4211 + li*17, m, land); } catch (e){ out.push({surface: 'scenes', key: `the ${m} map`, err: e.message}); continue; }
      const isFloor = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1;
      const r3 = C.as3d(d.props, () => true).concat(C.inside3d(d.props, isFloor, m === 'bivouac' ? {blocked: (x, y) => !!d.block[y*d.W + x]} : {}));      // (as main.js sceneFrame, view/campmap.js and view/campwatch.js draw them)
      out.push({surface: m === 'base' ? 'the forward camp' : m === 'bivouac' ? 'the camp by the road' : 'scenes', key: `the ${m} map in ${land0.region}/${land0.terrain}`, props: d.props, sky: () => true, W: d.W, models: (d.objs || []).concat(r3), woods: true}); } }
  return out; }

/* ------------------------------------------------------------------ judging one surface */
function judge(S, K, out, tally){
  const { C, PA, META, SH } = K, say = (sev, kind, text, where) => { const key = kind + '|' + S.surface + '|' + text; if (K.seen.has(key)) return; K.seen.add(key); out.push(F(sev, 'flat', `${S.key}: ${text}`, where || 'src/world/catalogue.js')); };
  const T = tally[S.surface] || (tally[S.surface] = {places: 0, things: 0, d3: 0, flat: 0, reasons: {}, low: 0, models: 0}); T.places++;
  for (const p of S.props || []){ const e = C.entry(p.type); if (!e || p.type === 'gone') continue; T.things++;
    if (e.k !== 'sprite'){ continue; }       // (a puzzle's device or a wall piece is drawn by hand, view/puzzleart.js, view/walldeco.js; animals walk)
    if (p.r3){ T.d3++; continue; }
    T.flat++; const i = Math.floor(p.y)*S.W + Math.floor(p.x), sky = S.sky(i), tw = K.twin(p.type);
    if (sky && MUST3D.test(p.type)) say('error', 'must3d', `"${p.type}" stands flat under the sky where its 3D model is wanted (${tw || 'none'}).`);
    else if (tw){ const why = !sky ? 'indoors' : S.woods && e.tree3d ? 'woods' : S.dungeon && e.after ? 'searched' : null, ok = (why && C.flatWhy(p.type, why)) || C.flatWhy(p.type, 'scale') || (e.in3d && C.flatWhy(p.type, 'cramped'));
      if (ok) T.reasons[ok] = (T.reasons[ok] || 0) + 1;
      else say('error', '3d', `"${p.type}" is drawn as a flat sprite ${sky ? 'under the sky' : 'indoors'} though its 3D "${tw}" exists, and the catalogue gives no reason (flat).`); }
    // its contact shadow (src/gfx/shade.js spriteShadows: the rule src/gfx/depth.js bakes)
    const sn = C.spriteOf(p.type), m = META[sn] || META[sn + '_l']; if (!m){ say('error', 'contact', `"${p.type}" is drawn with the sprite "${sn}", which is not in the atlas.`); continue; }
    if (m[3] < LOW_PX){ T.low++; continue; }
    if (!SH.spriteShadows(sn, m[3]).contact) say('error', 'contact', `"${p.type}" (${m[2]}x${m[3]} px) stands with no contact shadow at its base: its lit copy lays none (src/gfx/shade.js DEPTH_KINDS).`, 'src/gfx/shade.js'); }
  for (const p of S.stage || []){ T.stage = (T.stage || 0) + 1; if (p.err) say('error', 'stage', `its stage pieces would not lay out: ${p.err}`, 'src/view/guildlivery.js'); else if (p.draw && !p.depth) say('error', 'stage', `a hand-drawn stage piece at (${p.x}, ${p.y}) is drawn with no depth (no p.depth: sides, lit edge, cast or contact shadow), a flat sticker.`, 'src/view/guildlivery.js'); }
  for (const o of S.models || []){ if (!o || !o.type) continue; T.models++; const r = K.modelContact(o.type, o.v | 0);
    if (!r.ok && !((C.entry(o.type) || {}).hung)) say('error', 'contact', `the 3D "${o.type}" (look ${o.v | 0}) has no part low enough to lay a contact shadow where it stands${r.why ? ` (${r.why})` : ''}.`, 'src/view/propart.js'); }
}

/* ------------------------------------------------------------------ the realm map */
async function realm(quick, out, tally){
  const say = (sev, text, w = 'src/view/realmmap.js') => out.push(F(sev, 'flat', text, w));
  const T = tally.realm = {places: 0, things: 0, cast: 0, own: 0, low: 0, run: 0, drawn: 0};
  // the living layer: every putSprite with its shadow's width; every lit draw with its cast shadow
  const src = read('src/view/realmmap.js'), args = (s, at) => { let dep = 0, cur = '', list = []; for (let i = at; i < s.length; i++){ const c = s[i];
    if (c === '(' || c === '[' || c === '{'){ dep++; if (dep === 1 && c === '(') continue; } else if (c === ')' || c === ']' || c === '}'){ dep--; if (dep === 0){ list.push(cur.trim()); return list; } }
    if (c === ',' && dep === 1){ list.push(cur.trim()); cur = ''; continue; } cur += c; } return list; };
  const lines = src.split('\n');
  for (const [n, line] of lines.entries()){ let k = -1;
    while ((k = line.indexOf('putSprite(c, ', k + 1)) >= 0){ const a = args(line, k + 'putSprite'.length), fn = (a[1].match(/^A\.(\w+)\(/) || [])[1]; if (!fn) continue; T.drawn++;
      const sw = a[5] == null ? '0' : a[5]; if (sw !== '0') continue; if (REALM_OWN[fn]) continue;
      say('error', `The realm map draws "${fn}" (line ${n + 1}) with no shadow under it (putSprite's shadow width 0): it would stand on the map as a sticker.`); }
    let j = -1; while ((j = line.indexOf('drawImage(litOf(', j + 1)) >= 0){ T.drawn++; const head = line.slice(0, j); if (/castOn\(c, /.test(head.slice(Math.max(0, head.lastIndexOf(';', head.length - 2) - 200))) || REALM_SELF.test(head.slice(-260))) continue;
      say('error', `The realm map draws a lit piece (line ${n + 1}) with no cast shadow (castOn) and no shadow of its own.`); } }
  // the country as its chunks bake: what casts, what bakes its own, what is too low to
  const restore = stubCanvas(); globalThis.__IQ_LUSHPROBE = true;
  try { const M = await imp('src/view/realmmap.js'), W = new M.World(1, 4), step = quick ? 6 : 3;
    for (let cj = 1; cj < 19; cj += step) for (let ci = 1; ci < 22; ci += step){ const ch = W.bake(ci, cj); if (!ch || !ch.probe) continue; T.places++;
      for (const [own, h, run] of ch.probe.depth || []){ T.things++; if (own){ if (own === true) say('error', `A piece of the realm map's country is drawn with noShadow and no reason (view/realmmap.js World.bake: give it 'own' when its art bakes its shadow).`); else T.own++; continue; }
        if (run){ T.run++; continue; } if (h < 5){ T.low++; continue; } T.cast++; } }
    if (!T.things) say('error', 'The realm map\'s chunks baked with nothing placed: the probe (globalThis.__IQ_LUSHPROBE) gives no depth list.'); }
  catch (e){ say('error', `The realm map's bake failed in Node: ${e.message}`); }
  finally { delete globalThis.__IQ_LUSHPROBE; restore(); }
}

/* ------------------------------------------------------------------ the check */
export async function check({quick} = {}){
  const out = [], tally = {}, C = await imp('src/world/catalogue.js'), PA = await imp('src/view/propart.js'), { META } = await imp('src/gfx/atlas-meta.js'), SH = await imp('src/gfx/shade.js');
  const twin = id => { const e = C.entry(id); if (!e || e.k !== 'sprite') return null; return (e.as3d && e.as3d[0]) || (e.in3d && e.in3d[0]) || (e.d3 && e.d3[0]) || (PA.MODELS[id.replace(/^f_/, '')] ? id.replace(/^f_/, '') : null); };
  const MC = new Map(), modelContact = (type, v) => { const k = type + ':' + v; if (MC.has(k)) return MC.get(k); let r;
    try { const e = C.entry(type) || {}; if (e.afloat || e.aloft || e.wet && e.g === 'vehicle') r = {ok: true};      // (afloat: its wet line on the water; aloft: hung high between the great trees; rides: a part laid over another that lays the contact, a bunk's upper bed, iq-m5-334g)
      else { const md = PA.buildModel(type, v, 1); r = md.rides ? {ok: true} : md.noShadow ? {ok: false, why: 'its model says noShadow'} : md.solids.some(s => !s.noShadow && s.bb[2] < 14 && s.bb[5] > 1) || md.solids.every(s => s.bb[5] <= 3) ? {ok: true} : {ok: false, why: 'every part is above 14 px or casts nothing'}; } }      // (every part within 3 px of the ground: set flush into it, a channel or a hole)
    catch (err){ r = {ok: false, why: err.message}; } MC.set(k, r); return r; };
  const K = {C, PA, META, SH, twin, modelContact, seen: new Set()};
  for (const S of await surfaces(quick)){ if (S.err){ out.push(F('error', 'flat', `${S.key} would not lay out: ${S.err}`, 'tools/police/flat216.mjs')); continue; } try { judge(S, K, out, tally); } catch (e){ out.push(F('error', 'police', `The flat-sprite check on ${S.key} failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); } }
  await realm(quick, out, tally);
  // every model the catalogue knows, every look a placer may ask for, stands on its contact shadow
  for (const id of C.idsOf('model')){ const e = C.entry(id); if (e.unused || e.hung) continue; for (const v of [0, 1, 2, 3]){ const r = modelContact(id, v); if (!r.ok){ out.push(F('warn', 'flat', `The 3D "${id}" (look ${v}) lays no contact shadow (${r.why}).`, 'src/view/propart.js')); break; } } }
  // the counts
  for (const [s, T] of Object.entries(tally)){ if (s === 'realm'){ out.push(F('info', 'flat', `The realm map: ${T.things} pieces of country in ${T.places} chunks baked, ${T.cast} casting their shadow, ${T.own} with their own baked in, ${T.run} field bounds lit as built, ${T.low} under 5 px lying in the grass; ${T.drawn} draws of the living layer read, each with its shadow.`, 'view/realmmap.js')); continue; }
    out.push(F('info', 'flat', `${s}: ${T.places} laid out, ${T.things} things placed (${T.d3} sprites drawn as their 3D models, ${T.flat} as lit sprites${Object.keys(T.reasons).length ? `, of which ${Object.entries(T.reasons).map(([k, n]) => `${n} ${k}`).join(', ')} by the catalogue's reasons` : ''}, ${T.low} lying low on the ground), ${T.models} 3D models standing on their contact shadows.`, 'tools/police/flat216.mjs')); }
  return out; }

/* the World Builder proposes (engines propose): the sprites most often drawn flat for a reason, which a 3D model of
   their own would lift */
export async function advise({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), PA = await imp('src/view/propart.js'), n = {};
  for (const S of await surfaces(true)){ if (S.err) continue; for (const p of S.props || []){ const e = C.entry(p.type); if (!e || e.k !== 'sprite' || p.r3 || e.as3d || PA.MODELS[p.type.replace(/^f_/, '')]) continue; if (S.sky(Math.floor(p.y)*S.W + Math.floor(p.x))) n[p.type] = (n[p.type] || 0) + 1; } }
  const top = Object.entries(n).filter(([id]) => !/^f_(weeds|weeds2|flowers|gold|bones|rubble)$/.test(id)).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (top.length) out.push(F('idea', 'flat', `Under the sky these lit sprites have no 3D model yet (the most placed first): ${top.map(([id, k]) => `${id} ${k}`).join(', ')}. Ray-cast models of them in four facings (view/propart.js) would carry the 3D look past the towns' furniture.`, 'src/view/propart.js'));
  return out; }
