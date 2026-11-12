// Each place's own looks (iq-m5-269; the user, 12 Nov: "create more detailed assets for the towns so eg. markets/taverns
// or any other place dont look all the same across the towns/cities"). The World Builder deals every place its own inn,
// tavern and market (src/world/identity.js); this check holds it:
//   - no two lasting places of one style share the same set of looks for an inn, a tavern or a market (form, sign's
//     device, hall layout; market layout, stall mix, lead goods); the new places a changing world makes are compared too
//   - a place's inn and tavern differ; every device has its picture on the sign (view/buildart.js ICON) and its names
//   - every key building's spec takes its place's look (view/buildart.js makeSpec, sp.own), the same twice
//   - every new piece is catalogued with depth and its facings: the trestle and the timber booth as 3D models with a
//     front and a turn, a scale rule, and the same model in four facings; the new wall pieces drawn, catalogued, in scale
//   - a stall's variant round-trips its goods and cloth under 1024 (src/world/catalogue.js lookOf)
//   - the markets as laid out: each square market holds the shapes its identity deals, and its layout's pieces face the
//     square (sampled: Greywater, Cinderhold, Hrimgard and Reedmarsh)
import path from 'path';
import fs from 'fs';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export async function world({quick} = {}){
  const out = [], err = (t, w) => out.push(F('error', 'world', t, w || 'src/world/identity.js')), warn = (t, w) => out.push(F('warn', 'world', t, w || 'src/world/identity.js'));
  const ID = await imp('src/world/identity.js'), W = await imp('src/sim/world.js'), CAT = await imp('src/world/catalogue.js'), RU = await imp('src/world/rules.js');
  const { NEW_PLACES } = await imp('tools/police/towns86.mjs');
  const lasting = W.PLACES.filter(p => !p.dyn && !p.hid);
  // 1. no two of a style share a set
  const groups = new Map(); for (const P of lasting){ const k = ID.styleKey(P); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(P); }
  for (const [k, L] of groups) for (const svc of ['inn', 'tavern', 'market']){ const seen = new Map();
    for (const P of L){ if (svc !== 'inn' && !P.services.includes(svc) && svc !== 'market') continue; const s = ID.lookSet(P, svc); if (!s){ err(`${P.id}: no ${svc} look dealt.`); continue; }
      if (seen.has(s)) err(`${P.id} and ${seen.get(s)} (both ${k}) have the same ${svc}: ${s}.`); else seen.set(s, P.id); } }
  for (const N of NEW_PLACES){ if (!ID.identityOf(N)) { err(`the new place ${N.id} has no identity.`); continue; }
    for (const P of lasting) if (ID.styleKey(P) === ID.styleKey(N) && ID.lookSet(P, 'inn') === ID.lookSet(N, 'inn')) warn(`the new place ${N.name} draws the same inn as ${P.id}.`); }
  // 2. the inn and tavern differ; devices drawn and named
  const BA = fs.readFileSync(path.join(ROOT, 'src/view/buildart.js'), 'utf8');
  for (const P of lasting.concat(NEW_PLACES)){ const I = ID.identityOf(P); if (I.inn.form === I.tavern.form && I.inn.device === I.tavern.device) err(`${P.id}: its inn and tavern look the same.`);
    for (const L of [I.inn, I.tavern]){ if (!ID.DEVICES[L.device]) err(`${P.id}: the device ${L.device} has no names.`); if (!new RegExp('\\b' + L.device + ": \\['[.#]{6}'").test(BA)) err(`${P.id}: the sign's device ${L.device} has no picture (view/buildart.js ICON).`, 'src/view/buildart.js'); } }
  // 3. the specs take their looks
  const BS = await imp('src/view/buildart.js');
  for (const P of lasting.concat(NEW_PLACES)){ if (P.kind === 'camp' || P.kind === 'fair') continue;
    for (const svc of ['inn', 'tavern', 'smithy', 'apothecary']){ const b = {svc, id: svc, x: 4, y: 4, w: 12, h: 9, doors: [[9, 13, 0, 1]]}, a = BS.makeSpec(b, P), c = BS.makeSpec(b, P);
      if (!a.own) err(`${P.id}: its ${svc} does not take the place's own look.`, 'src/view/buildart.js makeSpec'); if (JSON.stringify(a) !== JSON.stringify(c)) err(`${P.id}: its ${svc}'s look is not the same twice.`, 'src/view/buildart.js'); } }
  // 4. new pieces catalogued with depth and facings
  const PA = await imp('src/view/propart.js');
  for (const id of ['trestle', 'tradebooth']){ const E = CAT.entry(id); if (!E || E.k !== 'model') { err(`${id} is not catalogued as a 3D model.`, 'src/world/catalogue.js'); continue; }
    if (E.front == null) err(`${id} has no front to face its context.`, 'src/world/catalogue.js'); if (!RU.SCALE[id]) err(`${id} has no scale rule.`, 'src/world/rules.js SCALE');
    const sz = new Set(); for (let rot = 0; rot < 4; rot++){ const v = CAT.faced(10 + 2*3, rot), md = PA.buildModel(id, v, 1); if (!md.solids.length) err(`${id} turned ${rot} draws nothing.`, 'src/view/propart.js'); sz.add(md.w + 'x' + md.h); if (md.solids.every(q => q.o && q.o.noShadow)) err(`${id} casts no shadow.`, 'src/view/propart.js'); }
    if (sz.size !== 2) err(`${id}'s four facings do not swap its footprint (${[...sz]}).`, 'src/view/propart.js turnModel'); }
  const WD = fs.readFileSync(path.join(ROOT, 'src/view/walldeco.js'), 'utf8');
  for (const L of Object.values(ID.FITTINGS)) for (const [t] of L.walls){ if (!CAT.entry(t)) err(`the wall piece ${t} is not catalogued.`, 'src/world/catalogue.js'); if (!RU.WALL_SCALE[t]) err(`the wall piece ${t} has no scale rule.`, 'src/world/rules.js WALL_SCALE'); if (!new RegExp('\\b' + t + ': \\{span').test(WD)) err(`the wall piece ${t} is not drawn.`, 'src/view/walldeco.js'); }
  // 4b. the halls inside: each layout its own set of things (the stair's place, a gallery, a snug, a hatch, a cellar),
  // the snug's screens and the cellar's trap as catalogued 3D models in scale, the beams by country drawn
  const feats = new Set(); for (const H of ID.PUB_HALLS){ const f = [H.hearth, H.seat, H.stair, H.gallery ? 'g' : '', H.snug ? 's' : '', H.hatch ? 'h' : '', H.cellar ? 'c' : ''].join('/'); if (feats.has(f)) err(`the hall ${H.id} has the same things as another.`); feats.add(f);
    if (!H.stair || [H.gallery, H.snug, H.hatch, H.cellar].filter(Boolean).length < 2) err(`the hall ${H.id} has too little of its own (a stair's place and two of gallery, snug, hatch, cellar).`); }
  for (const id of ['snugscreen', 'cellartrap']){ const E = CAT.entry(id); if (!E || E.k !== 'model') { err(`${id} is not catalogued as a 3D model.`, 'src/world/catalogue.js'); continue; } if (!RU.SCALE[id]) err(`${id} has no scale rule.`, 'src/world/rules.js SCALE');
    for (const v of [0, 4]){ const md = PA.buildModel(id, v, 1), fl = RU.scaleFaults(id, md); if (!md.solids.length) err(`${id} draws nothing.`, 'src/view/propart.js'); if (fl.length) err(`${id} is out of scale: ${fl.map(q => q.what + ' ' + q.got).join(', ')}.`, 'src/world/rules.js SCALE'); } }
  for (const t of ['wd_beam', 'wd_gallery', 'wd_hatch']) if (!new RegExp('\\b' + t + ': \\{span').test(WD)) err(`the wall piece ${t} is not drawn.`, 'src/view/walldeco.js');
  for (const L of Object.values(ID.FITTINGS)) if (!['oak', 'pine', 'sea', 'fen', 'soot'].includes(L.beams)) err(`a country's beams (${L.beams}) are not drawn.`);
  if (ID.FITTINGS.mine.beams !== 'soot') err('the mining towns\' beams are not soot-black.');
  // 4c. a jettied form on a house of two storeys or more stands its upper storey out (sp.jetty, painted in view/buildart.js)
  for (const P of lasting){ for (const svc of ['inn', 'tavern']){ const L = ID.buildingLook(P, svc, 0); if (!L || !L.form.jetty) continue; const b = {svc, id: svc, x: 4, y: 4, w: 12, h: 9, doors: [[9, 13, 0, 1]]}, a = BS.makeSpec(b, P);
    if (a.storeys >= 2 && !a.imp && !a.jetty) err(`${P.id}: its ${svc} is jettied by its form but not drawn so.`, 'src/view/buildart.js ownLook'); } }
  if (!/const JS = sp\.jetty/.test(BA) || !/h \+ J, JZ/.test(BA)) err('the jettied storey is not painted out over the street.', 'src/view/buildart.js paint');
  // 5. stall variants
  for (let g = 0; g < 10; g++) for (let c = 0; c < ID.CLOTH_SETS.length*5; c += 3) for (const rot of [0, 1]){ const v = ID.stallV(rot, {goods: g, cloth: c}), D = ID.stallDecode(v);
    if (v >= 1024 || D.trade !== g || D.rot !== !!rot || !D.cloth) { err(`a stall's variant ${v} does not round-trip (goods ${g}, cloth ${c}).`); break; } }
  for (const g of [0, 1, 2, 3, 4]) if (ID.stallDecode(g).trade !== g || ID.stallDecode(5 + g).trade !== g) err('the old stall variants no longer read as before.');
  // 6. the markets as laid out (a few towns; all with --full)
  if (!quick || true){ const CM = await imp('src/view/citymap.js'), ids = quick ? ['town', 'cinderhold'] : ['town', 'cinderhold', 'hrimgard', 'reedmarsh'];
    const lays = new Set();
    for (const id of ids){ const L = CM.buildCity(id), q = L.market, P = W.placeById(id), I = ID.identityOf(P); if (!q) continue; lays.add(I.market.layout);
      const inSq = o => o.x >= q.x && o.x < q.x + q.w && o.y >= q.y && o.y < q.y + q.h, pieces = L.objs.filter(o => inSq(o) && /^(stall|trestle|tradebooth|marketcart)$/.test(o.type));
      if (pieces.length < 3) warn(`${id}: its market holds only ${pieces.length} stalls and carts.`, 'src/view/citymap.js');
      const want = new Set(ID.STALL_SHAPES.filter((s, i) => I.market.mix[i] > 0).map(s => ID.SHAPE_MODEL[s])), got = new Set(pieces.map(o => o.type));
      if (![...got].some(t => want.has(t))) err(`${id}: none of its market's stalls is a shape its identity deals (${[...want]}).`, 'src/view/citymap.js');
      for (const o of pieces) if (!CAT.isFaced(o.v)) err(`${id}: a ${o.type} at ${o.x},${o.y} is not faced to the square.`, 'src/view/citymap.js'); }
    if (lays.size < 2) warn(`the sampled markets all share one layout (${[...lays]}).`); }
  out.push(F('info', 'world', `places' own looks: ${lasting.length} lasting places in ${groups.size} styles, every set of looks its own; ${Object.keys(ID.DEVICES).length} sign devices, ${ID.PUB_FORMS.length} house forms, ${ID.PUB_HALLS.length} hall layouts, ${ID.MARKET_LAYOUTS.length} market layouts.`));
  return out; }
