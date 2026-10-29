// Checks for iq-m5-042: more to do in every place (docs/m5-places-spec.md, first batch, part 1).
//   data   every curio has its tip, a known icon shape and a place it can be found by an activity that exists; every
//          set its tip; every signature its tip, its building (a closed building's look and sign in view/buildart.js, a
//          catalogue entry, its own tip) and its activity; every feast its tip and a set piece staged in the town; the
//          five steps of standing their tips and the place's best reward; the lantern festival only where a river runs;
//          the street events that should keep to their country do (no urchins in a village, no fried eel in the north)
//   world  each signature's building stands in its town, with a door onto ground people reach, and the weirs stand
//          in water beside the eel weirs
//   sim    place first: each lasting place's stay spends 20 to 30% of its hours on its own things (the life engine's
//          tilt, as tools/lifetest.mjs measures it)
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], CU = await imp('src/sim/curios.js'), PL = await imp('src/sim/places.js'), TI = await imp('src/view/tips.js'), CA = await imp('src/view/curioart.js'), LI = await imp('src/sim/life.js');
  const W = await imp('src/sim/world.js'), EV = await imp('src/sim/events.js'), HP = await imp('src/sim/happen.js'), CT = await imp('src/world/catalogue.js'), BA = await imp('src/view/buildart.js'), TS = await imp('src/view/townstage.js');
  const acts = new Set(LI.ACTIVITIES.map(a => a.id)), at = 'src/sim/curios.js';
  const n = Object.keys(CU.CURIOS).length; if (n < 55 || n > 70) out.push(F('warn', 'curios', `${n} curios: the spec asks for about 60.`, at));
  for (const c of Object.values(CU.CURIOS)){
    if (!TI.tipOf('curio:' + c.id)) out.push(F('error', 'curios', `The curio ${c.name} has no tip.`, 'src/view/placetips.js'));
    if (!CA.CURIO_SHAPES.includes(c.shape)) out.push(F('error', 'curios', `The curio ${c.name} has no icon (shape "${c.shape}").`, 'src/view/curioart.js'));
    if (!CU.SETS[c.set]) out.push(F('error', 'curios', `The curio ${c.name} belongs to no set.`, at));
    for (const a of c.src) if (!acts.has(a)) out.push(F('error', 'curios', `The curio ${c.name} is found by "${a}", which is not an activity.`, at));
    const where = c.where.replace(/^village:/, ''); if (!['fair', '*'].includes(where) && !W.placeById(where)) out.push(F('error', 'curios', `The curio ${c.name} is found in "${where}", which is not a place.`, at));
    if (!['fair', '*'].includes(where)){ const P = W.placeById(where), own = PL.ownOf(P); if (P && !c.src.some(a => own.includes(a))) out.push(F('warn', 'curios', `The curio ${c.name} is found only by things that are not ${P.name}'s own.`, at)); }
    for (const s of [c.name, c.what]) if (/\.\.\.|…/.test(s)) out.push(F('error', 'text', `"${s}" is cut short with dots.`, at)); }
  for (const k of Object.keys(CU.SETS)) if (!TI.tipOf('curioset:' + k)) out.push(F('error', 'curios', `The set ${k} has no tip.`, 'src/view/placetips.js'));
  for (const k of ['cabinet', 'curios', 'pstanding', 'feasts', 'feasts:on', 'feasts:off', 'fortune']) if (!TI.tipOf(k)) out.push(F('error', 'tooltips', `No tip for "${k}".`, 'src/view/placetips.js'));
  PL.STEPS.forEach((s, i) => { if (!TI.tipOf('pstanding:' + i)) out.push(F('error', 'standing', `The step ${s} has no tip.`, 'src/view/placetips.js')); });
  for (const P of W.PLACES) if (!P.dyn && !TI.tipOf('ptop:' + P.id)) out.push(F('error', 'standing', `${P.name} has no tip for its best reward.`, 'src/view/placetips.js'));
  // the signatures and their buildings
  for (const [id, S] of Object.entries(PL.SIGS)){
    if (!TI.tipOf('sig:' + id)) out.push(F('error', 'signatures', `The signature ${S.name} has no tip.`, 'src/view/placetips.js'));
    const B = PL.BUILDINGS[S.bld]; if (!B) { out.push(F('error', 'signatures', `The signature ${S.name} has no building.`, 'src/sim/places.js')); continue; }
    if (!TI.tipOf('svc:' + S.bld)) out.push(F('error', 'signatures', `The building ${B.name} has no tip.`, 'src/view/placetips.js'));
    if (!BA.USES.includes(S.bld)) out.push(F('error', 'signatures', `The building ${B.name} has no look of its own (view/buildart.js USE).`, 'src/view/buildart.js'));
    if (!CT.entry('bld_' + S.bld)) out.push(F('error', 'signatures', `The building ${B.name} is not in the World Builder's catalogue.`, 'src/world/catalogue.js'));
    if (!LI.ACTIVITIES.some(a => a.at === S.bld)) out.push(F('error', 'signatures', `Nothing is ever done in ${B.name}.`, 'src/sim/life.js')); }
  for (const [k, Fe] of Object.entries(PL.FEASTS)){ if (!TI.tipOf('feast:' + k)) out.push(F('error', 'feasts', `The feast ${Fe.name} has no tip.`, 'src/view/placetips.js'));
    if (!LI.ACTIVITIES.some(a => a.feast === k)) out.push(F('error', 'feasts', `Nobody can take part in ${Fe.name}.`, 'src/sim/life.js')); }
  // every signature set piece is staged in the town
  for (const key of Object.keys(HP.PIECES).filter(k => k.startsWith('sig:'))){ const ev = key.slice(4); for (const k of HP.piecesFor(key)) if (!(TS.SCRIPTED[k] || []).includes(ev)) out.push(F('error', 'happen', `The signature "${ev}" is played as a ${k}, which has no staging for it.`, 'src/view/townstage.js')); }
  // the lantern festival floats lanterns down a river: only where one runs (the spec's slip)
  const lan = EV.EVENTS.find(e => e.id === 'lanterns'); for (const P of W.PLACES) if (lan && lan.need({P, g: {realm: {rivals: {list: []}, cult: {threat: 0}}}}) && !PL.onRiver(P)) out.push(F('error', 'events', `The lantern festival can come to ${P.name}, which has no river to float them on.`, 'src/sim/events.js'));
  // street events in their country
  const kindsOf = id => (EV.EVENTS.find(e => e.at === 'street' && e.id === id) || {}).kinds;
  for (const id of ['purse', 'urchin', 'thief']){ const k = kindsOf(id); if (!k || k.includes('village') || k.includes('stilt')) out.push(F('error', 'events', `The street event "${id}" can happen in a village or a stilt town.`, 'src/sim/events.js')); }
  { const eel = EV.EVENTS.find(e => e.at === 'street' && e.id === 'eel'), hold = W.placeById('hrimgard'); if (eel && (!eel.need || eel.need({P: hold, g: {}}))) out.push(F('error', 'events', 'Fried eel can be sold in Hrimgard.', 'src/sim/events.js')); }
  return out;
}

export async function world(){
  const out = [], PL = await imp('src/sim/places.js'), W = await imp('src/sim/world.js'), CM = await imp('src/view/citymap.js'), { T } = await imp('src/sim/dungeon.js'), at = 'src/view/citymap.js';
  for (const P of W.PLACES.filter(p => !p.dyn)){ const want = PL.sigBuildings(P); if (!want.length) continue; const L = CM.buildCity(P.id), d = L.d;
    for (const s of want){ const b = L.bld.find(q => q.svc === s); if (!b){ out.push(F('error', 'signatures', `${P.name} has no ${PL.BUILDINGS[s].name}: its signature has nowhere to happen.`, at)); continue; }
      if (!(b.doors || []).length) out.push(F('error', 'signatures', `${P.name}'s ${PL.BUILDINGS[s].name} has no door.`, at));
      // reachable: a free cell inside it joins the town's square by open ground
      const seen = new Uint8Array(d.W*d.H), sq = [Math.floor(L.square[0]), Math.floor(L.square[1])], pass = i => d.tiles[i] === T.FLOOR && !d.block[i]; let st = -1;
      for (let r = 0; r < 12 && st < 0; r++) for (let dy = -r; dy <= r && st < 0; dy++) for (let dx = -r; dx <= r; dx++){ const i = (sq[1] + dy)*d.W + sq[0] + dx; if (i >= 0 && i < d.W*d.H && pass(i)){ st = i; break; } }
      const q = st >= 0 ? [st] : []; if (st >= 0) seen[st] = 1; while (q.length){ const i = q.pop(), x = i % d.W; for (const j of [i + 1, i - 1, i + d.W, i - d.W]){ if (j < 0 || j >= d.W*d.H || seen[j] || Math.abs(j % d.W - x) > 1 || !pass(j)) continue; seen[j] = 1; q.push(j); } }
      let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (seen[y*d.W + x]) ok = true;
      if (!ok) out.push(F('error', 'signatures', `${P.name}'s ${PL.BUILDINGS[s].name} cannot be walked into from the square.`, at));
      if (s === 'weirs'){ const n = L.objs.filter(o => o.type === 'weir').length; if (!n) out.push(F('warn', 'signatures', `${P.name}'s eel weirs have no weirs in the water.`, at)); } } }
  return out;
}

/* place first: the share of a stay on the place's own things, for each lasting place (target 20 to 30%) */
export async function sim({stays = 10} = {}){
  const out = [], G = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), IT = await imp('src/sim/items.js'), RN = await imp('src/sim/rng.js'), PL = await imp('src/sim/places.js');
  for (const P of W.PLACES.filter(p => !p.dyn)){
    const g = G.newGuild(); g.realm.seed = 99; g.realm.rank = 'D'; g.rooms = {maproom: 3, tavern: 1}; R.chart(g); const r = RN.rng(99);
    for (const h of Object.values(g.heroes)){ h.lv = 30; h.xp = 0; h.gear = {}; for (const s of IT.SLOTS) if (s !== 'ring2') h.gear[s] = IT.makeItem(r, 30, 0, 'rar', {slot: s}); }
    g.gold = 1600; g.clock = 9*R.HOUR; g.realm.lastHour = 9; const own = PL.ownOf(P); let tot = 0, mine = 0;
    for (let i = 0; i < stays; i++){ const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + W.stayHours(P.id); g.realm.trip = {phase: 'home', place: P.id, party, readyAt: g.clock + hours*R.HOUR};
      for (let k = 0; k < Math.ceil(hours); k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); for (const a of Object.values(g.life.acts)){ tot++; if (own.includes(a.id)) mine++; } }
      g.realm.trip = {phase: 'out', kind: 'move', party}; LI.lifeHour(g); for (let k = 0; k < (2 + i % 3)*24; k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); } }
    const sh = mine/Math.max(1, tot); if (sh < .17 || sh > .33) out.push(F('warn', 'place first', `${P.name}: ${Math.round(sh*100)}% of a stay on its own things (the target is 20 to 30%).`, 'src/sim/places.js PLACE_TUNE', 'Tune its home weight or reserved block; measure with node tools/lifetest.mjs.'));
    else out.push(F('info', 'place first', `${P.name}: ${Math.round(sh*100)}% of a stay on its own things.`, 'tools/lifetest.mjs')); }
  return out;
}
