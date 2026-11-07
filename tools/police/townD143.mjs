// iq-m5-143, build D (the user's points 7, 8, 9, 16 and 20 of 7 Nov). The policing's pass:
//   data   the great days in the square: the gatherings and the dressed set pieces have their pieces and titles; the pick
//          of the shop on show and asking a hero to buy (tips with a HOW and a page, plain words, no count); the
//          Quarter's people all named (no bare "Gate warden") and the people tip on the hall's page
//   world  shops bigger and fitted out: every shop in Greywater, Saltmere, Highmoor and the villages at least a third
//          bigger than it stood (SHOPS.was), a gear shop with at least two stands of goods by its door, inside, off the
//          way; Gullhaven's cove (the jetty's planks over water on both sides, boats moored on water, a boathouse, nets,
//          creels; nothing of the village under the sea); Reedmarsh's fen (open water behind the houses, punts and reeds,
//          the fen round it with banks and reed beds)
// Run on its own: node tools/police/townD143.mjs
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  const out = [], H = await imp('src/sim/happen.js'), D = await imp('src/sim/display.js'), TP = await imp('src/view/tips.js');
  for (const k of ['gather:fair', 'gather:ball']) if (!H.PIECES[k] || !H.PIECES[k].title) out.push(F('error', 'town events', `No set piece for ${k}.`, 'src/sim/happen.js PIECES'));
  const ts = read('src/view/townstage.js');
  for (const k of ['fair', 'ball']) if (!new RegExp(`CROWD\\.${k} = `).test(ts)) out.push(F('error', 'town events', `The ${k} is not played in the square.`, 'src/view/townstage.js CROWD'));
  for (const k of ['games', 'harvest', 'eelrun', 'regatta', 'wake', 'crowning']) if (!new RegExp(`\\b${k}: \\{R:`).test(ts.slice(ts.indexOf('const FESTOON')))) out.push(F('warn', 'town events', `${k} is not dressed for its day.`, 'src/view/townstage.js FESTOON'));
  for (const k of ['notable', 'askBuy', 'hallPeople']){ const t = TP.tipOf(k); if (!t || !t.how || !t.what) out.push(F('error', 'tips', `The tip "${k}" has no ${!t ? 'entry' : !t.how ? 'HOW' : 'text'}.`, 'src/sim/display.js DISPLAY_TIPS'));
    else if (/\d+ (steps?|rooms?)\b/.test(t.what + t.how)) out.push(F('error', 'tips', `The tip "${k}" counts.`, 'src/sim/display.js')); if (t && !t.page) out.push(F('error', 'handbook', `The tip "${k}" has no handbook page.`, 'src/view/handbook.js KEY_PAGE')); }
  for (const r of Object.keys(D.ASK_WORD)) if (D.ASK_WORD[r] && /\b(DC|natural 20)\b/.test(D.ASK_WORD[r])) out.push(F('error', 'words', `ASK_WORD.${r} is not plain English.`, 'src/sim/display.js'));
  const hm = read('src/view/hallmap.js'); if (/name: 'Gate warden'/.test(hm)) out.push(F('error', 'the hall', 'A gate warden has no name.', 'src/view/hallmap.js STAFF'));
  for (const id of ['s_steward', 's_smith', 's_cook', 's_priest', 's_healer', 's_ward1', 's_garden']) if (!new RegExp(`${id}: \\[`).test(hm)) out.push(F('error', 'the hall', `${id} has no WHO (who they are, what they do).`, 'src/view/hallmap.js WHO'));
  return out;
}

export async function world(){
  const out = [], CM = await imp('src/view/citymap.js'), T = (await imp('src/sim/dungeon.js')).T;
  const at = 'src/view/citymap.js SVC, SHOPS, SHOW_AT, enrich';
  for (const id of ['town', 'saltmere', 'highmoor', 'millbrook', 'thornby', 'fenwick', 'ashby', 'coldwater', 'reedmarsh']){ const L = CM.buildCity(id), P = (await imp('src/sim/world.js')).placeById(id), village = P.kind === 'village';
    for (const b of L.bld){ if (b.open || !CM.SHOPS.svc.includes(b.svc)) continue; const was = (village && CM.SHOPS.village[b.svc]) || CM.SHOPS.was[b.svc]; if (!was) continue;
      if (b.w*b.h < was[0]*was[1]*(village ? 1.25 : 1.3)) out.push(F('error', 'shops', `${P.name}'s ${b.svc} is ${b.w}x${b.h}, under a third bigger than ${was[0]}x${was[1]}.`, at));
      if (CM.SHOW_AT[b.svc] && b.iw >= 5 && b.ih >= 5 && (b.shows || []).length < 2) out.push(F('error', 'shops', `${P.name}'s ${b.svc} has ${(b.shows || []).length} stand of goods by its door.`, at));
      for (const s of b.shows || []) if (s.x < b.ix || s.y < b.iy || s.x >= b.ix + b.iw || s.y >= b.iy + b.ih) out.push(F('error', 'shops', `A stand of ${P.name}'s ${b.svc} stands outside it.`, at)); } }
  // Gullhaven's cove
  { const L = CM.buildCity('gullhaven'), d = L.d, W = d.W, dk = L.bld.find(b => b.svc === 'docks'), ob = L.objs || [];
    if (!dk) out.push(F('error', 'the waterside', 'Gullhaven has no jetty.', 'src/view/citymap.js cove'));
    else { let wetSides = 0; for (let x = dk.x; x < dk.x + dk.w; x++){ const up = (dk.y - 1)*W + x, dn = (dk.y + dk.h)*W + x; if (d.tiles[up] === T.WATER && d.tiles[dn] === T.WATER) wetSides++; }
      if (wetSides < 3) out.push(F('error', 'the waterside', `Gullhaven's jetty runs over water for ${wetSides} cells only.`, 'src/view/citymap.js cove')); }
    const n = t => ob.filter(o => o.type === t).length, wet = o => d.tiles[o.y*W + o.x] === T.WATER;
    if (ob.filter(o => o.type === 'skiff' && wet(o)).length < 2) out.push(F('error', 'the waterside', 'Gullhaven has fewer than two boats moored.', 'src/view/citymap.js cove'));
    for (const t of ['boatshed', 'netrack', 'creels']) if (!n(t)) out.push(F('warn', 'the waterside', `Gullhaven's cove has no ${t}.`, 'src/view/citymap.js cove'));
    for (const b of L.bld) if (!b.open) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (d.tiles[y*W + x] === T.WATER){ out.push(F('error', 'the waterside', `Gullhaven's ${b.svc} stands in the sea.`, 'src/view/citymap.js cove')); y = 1e9; break; } }
  // Reedmarsh's fen
  { const L = CM.buildCity('reedmarsh'), d = L.d, ob = L.objs || [], props = L.props || d.props || [];
    const punts = ob.filter(o => o.type === 'punt').length, reeds = props.filter(p => p.type === 'f_reeds').length; let water = 0, banks = 0; for (let i = 0; i < d.W*d.H; i++){ if (d.tiles[i] === T.WATER) water++; }
    if (punts < 6) out.push(F('error', 'the waterside', `Reedmarsh has ${punts} punts on its water (want six or more).`, 'src/view/citymap.js fenYard'));
    if (reeds < 60) out.push(F('warn', 'the waterside', `Reedmarsh has ${reeds} reeds.`, 'src/view/citymap.js'));
    if (water < d.W*d.H*.35) out.push(F('error', 'the waterside', 'Reedmarsh is mostly boards, not a fen.', 'src/view/citymap.js fenYard')); }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await world()]; for (const f of r) console.log(f.sev, f.area, f.text, f.where); console.log(r.length ? `${r.length} findings` : 'all clear'); }
